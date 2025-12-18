import { useEffect, useMemo, useRef, useState } from "react";
import Page from "../components/Page.jsx";
import ResultCard from "../components/ResultCard.jsx";

function pad(n){ return String(n).padStart(2,"0"); }
function fmt(ms){
  const s = Math.max(0, Math.floor(ms/1000));
  const m = Math.floor(s/60);
  const r = s%60;
  return `${pad(m)}:${pad(r)}`;
}

export default function Timer() {
  const LS_KEY = "maxapp_timer_v1";
  const [minutes, setMinutes] = useState("10");
  const [seconds, setSeconds] = useState("0");
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const endAtRef = useRef(0);
  const ivRef = useRef(null);

  const start = (min, sec = seconds) => {
    const m = Number(min) || 0;
    const s = Number(sec) || 0;
    const ms = Math.max(1, (m * 60 + s) * 1000);
    setRunning(true);
    setRemaining(ms);
    endAtRef.current = Date.now() + ms;

    try { localStorage.setItem(LS_KEY, JSON.stringify({ endAt: endAtRef.current, running: true })); } catch {}

    if (ivRef.current) clearInterval(ivRef.current);
    ivRef.current = setInterval(() => {
      const left = endAtRef.current - Date.now();
      setRemaining(Math.max(0, left));
      if (left <= 0) {
        clearInterval(ivRef.current);
        ivRef.current = null;
        setRunning(false);
        // simple finish notification (while open)
        try {
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification("타이머 종료", { body: "시간이 끝났어!" });
          }
        } catch {}
        // fallback
        try { navigator.vibrate?.([200,100,200]); } catch {}
      }
    }, 250);
  };

  const stop = () => {
    try { localStorage.setItem(LS_KEY, JSON.stringify({ endAt: 0, running: false })); } catch {}
    setRunning(false);
    setRemaining(0);
    if (ivRef.current) clearInterval(ivRef.current);
    ivRef.current = null;
  };

  const pause = () => {
    try { localStorage.setItem(LS_KEY, JSON.stringify({ endAt: Date.now() + remaining, running: false })); } catch {}
    setRunning(false);
    if (ivRef.current) clearInterval(ivRef.current);
    ivRef.current = null;
  };

  const resume = () => {
    try { localStorage.setItem(LS_KEY, JSON.stringify({ endAt: Date.now() + remaining, running: true })); } catch {}
    if (remaining <= 0) return;
    setRunning(true);
    endAtRef.current = Date.now() + remaining;
    if (ivRef.current) clearInterval(ivRef.current);
    ivRef.current = setInterval(() => {
      const left = endAtRef.current - Date.now();
      setRemaining(Math.max(0, left));
      if (left <= 0) {
        clearInterval(ivRef.current);
        ivRef.current = null;
        setRunning(false);
        try {
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification("타이머 종료", { body: "시간이 끝났어!" });
          }
        } catch {}
        try { navigator.vibrate?.([200,100,200]); } catch {}
      }
    }, 250);
  };

  useEffect(() => () => { if (ivRef.current) clearInterval(ivRef.current); }, []);

  const requestPerm = async () => {
    if (!("Notification" in window)) return alert("이 브라우저는 알림을 지원하지 않아.");
    try {
      const p = await Notification.requestPermission();
      if (p === "granted") alert("알림 권한 허용됨!");
      else alert("알림 권한이 허용되지 않았어.");
    } catch {
      alert("알림 권한 요청 실패");
    }
  };

  const presets = [5, 10, 20, 30];

  return (
    <Page title="타이머">
      <div className="card">
        <div className="sectionTitle">원터치</div>
        <div className="chipRow">
          {presets.map((m) => (
            <button key={m} className="chipBtn" onClick={() => start(m)} type="button">{m}분</button>
          ))}
        </div>

        <div className="divider" />

        <div className="sectionTitle">커스텀</div>
        <div className="row">
          <label>분</label>
          <input value={minutes} onChange={(e) => setMinutes(e.target.value)} inputMode="numeric" placeholder="예: 12" />
        </div>

        <div className="row">
          <label>초</label>
          <input value={seconds} onChange={(e) => setSeconds(e.target.value)} inputMode="numeric" placeholder="예: 30" />
        </div>

        <div className="btnRow">
          <button className="primaryBtn" onClick={() => start(minutes, seconds)} type="button">시작</button>
          <button className="secondaryBtn" onClick={requestPerm} type="button">알림 권한</button>
        </div>

        <div className="muted" style={{ paddingTop: 6 }}>
          * 알림은 앱/브라우저가 켜져 있을 때 가장 잘 동작해요.
        </div>
      </div>

      <ResultCard
        label="남은 시간"
        value={remaining ? fmt(remaining) : "—"}
        sub={running ? "진행 중" : (remaining ? "일시정지" : "대기")}
        right={
          <div style={{ display: "flex", gap: 8 }}>
            {running ? (
              <button className="copyBtn" onClick={pause} type="button">일시정지</button>
            ) : (
              <button className="copyBtn" onClick={resume} type="button" disabled={remaining <= 0}>재개</button>
            )}
            <button className="copyBtn" onClick={stop} type="button">정지</button>
          </div>
        }
      />
    </Page>
  );
}
