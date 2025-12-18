import { useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import CardButton from "../components/CardButton.jsx";
import ThemeSheet from "../components/ThemeSheet.jsx";
import MiniCalendar from "../components/MiniCalendar.jsx";
import TodaySummary from "../components/TodaySummary.jsx";
import { safeParse } from "../app/utils.js";

export default function Home() {
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [marked, setMarked] = useState([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("maxapp_calendar_v1");
      const data = raw ? JSON.parse(raw) : [];
      if (Array.isArray(data)) setMarked(Array.from(new Set(data.map((x) => x.date))));
    } catch {}
  }, []);

  const RECENT_KEY = "maxapp_recent_v1";

  const onOpen = (path) => {
    try {
      const obj = safeParse(localStorage.getItem(RECENT_KEY), {});
      obj[path] = Date.now();
      localStorage.setItem(RECENT_KEY, JSON.stringify(obj));
    } catch {}
    nav(path);
  };

  const baseFeatures = useMemo(() => [
    { path: "/delivery", icon: "🍕", title: "배달비 나누기", desc: "더치페이 자동 계산" },
    { path: "/settle", icon: "💳", title: "정산", desc: "누가 누구에게 얼마" },
    { path: "/quick", icon: "💰", title: "빠른 나누기", desc: "총액 ÷ 인원" },
    { path: "/pick", icon: "🍜", title: "뭐먹지", desc: "조건으로 걸러서 결정" },
    { path: "/spend", icon: "🧠", title: "사도 되나?", desc: "소비 판단 도우미" },
    { path: "/med", icon: "💊", title: "복용 알림", desc: "복용 체크 + 알림" },
    { path: "/timer", icon: "⏱️", title: "타이머", desc: "5/10/20/30분 원터치" },
    { path: "/check", icon: "📝", title: "체크리스트", desc: "할 일 체크" },
    { path: "/date", icon: "📆", title: "날짜 계산기", desc: "100일/마감 계산" },
    { path: "/focus", icon: "🎧", title: "집중 모드", desc: "25/5 포모도로" }
  ], []);

  const features = useMemo(() => {
    try {
      const recent = safeParse(localStorage.getItem(RECENT_KEY), {});
      return baseFeatures.slice().sort((a, b) => (recent[b.path] || 0) - (recent[a.path] || 0));
    } catch {
      return baseFeatures;
    }
  }, [baseFeatures]);

  return (
    <div className="wrap">
      <header className="homeHeader">
        <div className="homeTopRow">
          <div>
            <div className="homeTitle">MAX APP</div>
          </div>
          <button className="iconBtn" onClick={() => setOpen(true)} aria-label="settings" type="button">⚙️</button>
        </div>
      </header>

      <main className="content">
        <TodaySummary />

        <div className="grid">
          {features.map((f) => (
            <CardButton key={f.path} icon={f.icon} title={f.title} desc={f.desc} onClick={() => onOpen(f.path)} />
          ))}
        </div>

        <div className="card" style={{ marginTop: 14 }}>
          <div className="sectionTitle">이번 달</div>
          <div
            className="calPreview"
            onClick={() => onOpen("/calendar")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === "Enter") onOpen("/calendar"); }}
          >
            <MiniCalendar marked={marked} />
          </div>
          <button className="ghostBtn" onClick={() => onOpen("/calendar")} type="button">+ 일정 추가 / 보기</button>
          <div className="muted" style={{ paddingTop: 10 }}>제작자 : 이지운</div>
        </div>
      </main>

      <ThemeSheet open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
