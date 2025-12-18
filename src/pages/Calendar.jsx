import { useEffect, useMemo, useState } from "react";
import Page from "../components/Page.jsx";
import MiniCalendar from "../components/MiniCalendar.jsx";

const LS_KEY = "maxapp_calendar_v1";

function safeParse(s, fallback){
  try { const v = JSON.parse(s); return v ?? fallback; } catch { return fallback; }
}
function ymd(d){
  const y=d.getFullYear();
  const m=String(d.getMonth()+1).padStart(2,"0");
  const day=String(d.getDate()).padStart(2,"0");
  return `${y}-${m}-${day}`;
}

export default function Calendar() {
  const [selected, setSelected] = useState(ymd(new Date()));
  const [title, setTitle] = useState("");
  const [items, setItems] = useState([]); // {id, date, title}

  useEffect(() => {
    const raw = localStorage.getItem(LS_KEY);
    const data = safeParse(raw, []);
    if (Array.isArray(data)) setItems(data);
  }, []);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(items));
  }, [items]);

  const marked = useMemo(() => Array.from(new Set(items.map(x => x.date))), [items]);

  const todays = useMemo(() => items.filter(x => x.date === selected), [items, selected]);

  const add = () => {
    const t = (title || "").trim();
    if (!t) return alert("일정 내용을 입력해줘.");
    const id = crypto?.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
    setItems([{ id, date: selected, title: t }, ...items]);
    setTitle("");
  };

  const remove = (id) => setItems(items.filter(x => x.id !== id));

  const copyDay = async () => {
    const lines = todays.length ? todays.map(x => `• ${x.title}`).join("\n") : "일정 없음";
    try {
      await navigator.clipboard.writeText(`${selected}\n${lines}`);
      alert("복사했어요!");
    } catch {
      alert("복사 실패. 브라우저 권한을 확인해줘.");
    }
  };

  return (
    <Page title="캘린더" backTo="/home">
      <div className="card">
        <div className="sectionTitle">이번 달</div>
        <MiniCalendar marked={marked} />
        <div className="muted" style={{ paddingTop: 8 }}>
          날짜 선택은 아래에서 해줘. (표시는 ‘일정이 있는 날짜’)
        </div>
      </div>

      <div className="card">
        <div className="sectionTitle">날짜 선택</div>
        <div className="row">
          <label>날짜</label>
          <input type="date" value={selected} onChange={(e) => setSelected(e.target.value)} />
        </div>

        <div className="divider" />

        <div className="sectionTitle">중요 일정 추가</div>
        <div className="row">
          <label>내용</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="예: 병원 3시 / 대회 신청 마감" />
        </div>
        <div className="btnRow">
          <button className="primaryBtn" onClick={add} type="button">추가</button>
          <button className="secondaryBtn" onClick={copyDay} type="button">복사</button>
        </div>
      </div>

      <div className="card">
        <div className="sectionTitle">{selected} 일정</div>
        {todays.length === 0 ? (
          <div className="muted">등록된 일정이 없어요.</div>
        ) : (
          todays.map((x) => (
            <div className="line" key={x.id}>
              <span>{x.title}</span>
              <button className="miniBtn" onClick={() => remove(x.id)} type="button" title="삭제">✕</button>
            </div>
          ))
        )}
      </div>
    </Page>
  );
}
