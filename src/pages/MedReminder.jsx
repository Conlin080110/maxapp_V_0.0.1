import { useEffect, useMemo, useRef, useState } from "react";
import Page from "../components/Page.jsx";
import ResultCard from "../components/ResultCard.jsx";
import { ensureNotificationPermission, showLocalNotification } from "../app/notify.js";

const LS_KEY = "conven_med_v1";

function safeParse(jsonStr, fallback) {
  try {
    const v = JSON.parse(jsonStr);
    return v ?? fallback;
  } catch {
    return fallback;
  }
}
function todayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function minutesOfDay(timeStr) {
  const [h, m] = String(timeStr || "00:00").split(":").map((x) => Number(x));
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return Math.max(0, Math.min(23, h)) * 60 + Math.max(0, Math.min(59, m));
}
function fmtTime(timeStr) {
  return timeStr || "00:00";
}

export default function MedReminder() {
  const [name, setName] = useState("영양제");
  const [time, setTime] = useState("09:00");
  const [notifOk, setNotifOk] = useState(false);
  const lastFiredRef = useRef({});
  const [list, setList] = useState([]);
  const [perm, setPerm] = useState(typeof Notification !== "undefined" ? Notification.permission : "unsupported");
  const firedRef = useRef(new Set());

  useEffect(() => {
    const raw = localStorage.getItem(LS_KEY);
    const data = safeParse(raw, []);
    if (Array.isArray(data)) setList(data);
  }, [])
  useEffect(() => {
    setNotifOk(typeof Notification !== "undefined" && Notification.permission === "granted");
  }, []);
;

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(list));
  }, [list]);

  const tkey = useMemo(() => todayKey(), []);

  const dueSoon = useMemo(() => {
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const pending = list
      .filter((x) => !x?.days?.[tkey])
      .map((x) => ({ ...x, min: minutesOfDay(x.time) }))
      .sort((a, b) => a.min - b.min);
    const next = pending.find((x) => x.min >= nowMin) || pending[0];
    if (!next) return null;
    const diff = next.min - nowMin;
    return { ...next, diff: diff < 0 ? diff + 24 * 60 : diff };
  }, [list, tkey]);

  const requestPerm = async () => {
    if (!("Notification" in window)) {
      alert("이 브라우저는 알림을 지원하지 않아.");
      return;
    }
    try {
      const p = await Notification.requestPermission();
      setPerm(p);
      if (p === "granted") alert("알림 권한 허용됨!");
    } catch {
      alert("알림 권한 요청 실패");
    }
  };

  
  const requestNotif = async () => {
    const r = await ensureNotificationPermission();
    setNotifOk(!!r.ok);
    if (!r.ok) alert("알림 권한이 필요해요. (브라우저 설정에서 알림 허용)");
  };

const add = () => {
    const n = (name || "").trim();
    const t = (time || "09:00").trim();
    if (!n) return alert("이름을 입력해줘.");
    const id = crypto?.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
    setList([{ id, name: n, time: t, days: {} }, ...list]);
  };

  const toggleDone = (id) => {
    setList((prev) =>
      prev.map((x) => {
        if (x.id !== id) return x;
        const days = { ...(x.days || {}) };
        days[tkey] = !days[tkey];
        return { ...x, days };
      })
    );
  };

  const removeItem = (id) => setList((prev) => prev.filter((x) => x.id !== id));

  const resetToday = () => {
    if (!confirm("오늘 체크를 초기화할까?")) return;
    setList((prev) =>
      prev.map((x) => {
        const days = { ...(x.days || {}) };
        delete days[tkey];
        return { ...x, days };
      })
    );
    firedRef.current = new Set();
  };

  // in-app notifications (while open)
  useEffect(() => {
    if (!("Notification" in window)) return;

    const tick = () => {
      const now = new Date();
      const nowKey = todayKey(now);
      const nowMin = now.getHours() * 60 + now.getMinutes();

      list.forEach((x) => {
        const dueMin = minutesOfDay(x.time);
        const done = !!x?.days?.[nowKey];
        if (done) return;

        if (nowMin === dueMin) {
          const key = `${nowKey}|${x.id}|${dueMin}`;
          if (firedRef.current.has(key)) return;
          firedRef.current.add(key);

          if (Notification.permission === "granted") {
            new Notification("복용 알림", { body: `${x.name} - ${fmtTime(x.time)}` });
          }
        }
      });
    };

    const iv = setInterval(tick, 10 * 1000);
    
  useEffect(() => {
    if (!notifOk) return;

    const tick = async () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2,"0");
      const mm = String(now.getMinutes()).padStart(2,"0");
      const key = `${now.getFullYear()}-${now.getMonth()+1}-${now.getDate()} ${hh}:${mm}`;

      for (const x of list) {
        if (!x?.name || !x?.time) continue;
        // only notify if not checked today and time matches HH:MM
        if (x.time !== `${hh}:${mm}`) continue;
        if (x.days?.[tkey]) continue;

        const lastKey = lastFiredRef.current[x.id];
        if (lastKey === key) continue; // avoid duplicates within the same minute

        lastFiredRef.current[x.id] = key;
        await showLocalNotification("복용 알림", {
          body: `${x.name} 복용할 시간이에요 (${x.time})`,
          tag: `med-${x.id}`,
          renotify: false,
        });
      }
    };

    // check often enough to catch the minute change
    const iv = window.setInterval(tick, 20_000);
    tick();
    return () => window.clearInterval(iv);
  }, [notifOk, list, tkey]);

return () => clearInterval(iv);
  }, [list]);

  const copy = async () => {
    try {
      const lines = list.map((x) => `${x.name} (${fmtTime(x.time)}) - ${x?.days?.[tkey] ? "오늘 완료" : "미완료"}`).join("\n");
      await navigator.clipboard.writeText(lines || "등록된 항목 없음");
      alert("복사했어요!");
    } catch {
      alert("복사 실패. 브라우저 권한을 확인해줘.");
    }
  };

  const doneCount = list.filter((x) => x?.days?.[tkey]).length;

  return (
    <Page title="복용 알림">
      <div className="card">
        <div className="sectionTitle">추가</div>
        <div className="row">
          <label>이름</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="예: 오메가3" />
        </div>
        <div className="row">
          <label>시간</label>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>

        <div className="btnRow">
          <button className="primaryBtn" onClick={add} type="button">추가하기</button>
          <button className="secondaryBtn" onClick={resetToday} type="button">오늘 초기화</button>
        </div>

        <div className="divider" />

        <div className="sectionTitle">알림</div>
        <div className="row" style={{ marginTop: 0 }}>
          <label>권한</label>
          <div className="chip">{perm}</div>
        </div>
        <button className="ghostBtn" onClick={requestPerm} type="button">알림 권한 요청</button>
        <div className="muted" style={{ paddingTop: 6 }}>* 알림은 브라우저/앱이 켜져 있을 때 가장 잘 동작해요.</div>
      </div>

      <ResultCard
        label="오늘 상태"
        value={`${doneCount}/${list.length || 0} 완료`}
        sub={dueSoon ? `다음: ${dueSoon.name} (${fmtTime(dueSoon.time)}) · 약 ${dueSoon.diff}분 후` : "등록된 항목이 없거나, 오늘은 다 완료했어요."}
        right={<button className="copyBtn" onClick={copy} type="button">복사</button>}
      />

      <div className="card">
        <div className="sectionTitle">목록</div>
        {list.length === 0 ? (
          <div className="muted">아직 등록된 항목이 없어요.</div>
        ) : (
          list.map((x) => (
            <div className="medRow" key={x.id}>
              <button className={"checkBtn " + (x?.days?.[tkey] ? "on" : "")} onClick={() => toggleDone(x.id)} type="button" aria-label="toggle">
                {x?.days?.[tkey] ? "✓" : ""}
              </button>
              <div className="medInfo">
                <div className="medName">{x.name}</div>
                <div className="medTime">{fmtTime(x.time)}</div>
              </div>
              <button className="miniBtn" onClick={() => removeItem(x.id)} type="button" title="삭제">✕</button>
            </div>
          ))
        )}
      </div>
    </Page>
  );
}
