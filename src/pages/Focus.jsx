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

export default function Focus(){
  const LS_KEY = "maxapp_focus_v1";
  const [workMin, setWorkMin] = useState("25");
  const [restMin, setRestMin] = useState("5");
  const [phase, setPhase] = useState("ready"); // ready, work, rest
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const endAtRef = useRef(0);
  const ivRef = useRef(null);
  const sessionsRef = useRef(0);

  const startPhase = (nextPhase) => {
    const min = nextPhase === "work" ? Number(workMin)||25 : Number(restMin)||5;
    const ms = Math.max(1, min) * 60 * 1000;
    setPhase(nextPhase);
    setRunning(true);
    setRemaining(ms);
    endAtRef.current = Date.now() + ms;

    try { localStorage.setItem(LS_KEY, JSON.stringify({ phase: nextPhase, endAt: endAtRef.current, running: true, sessions: sessionsRef.current })); } catch {}

    if (ivRef.current) clearInterval(ivRef.current);
    ivRef.current = setInterval(() => {
      const left = endAtRef.current - Date.now();
      setRemaining(Math.max(0, left));
      if (left <= 0) {
        clearInterval(ivRef.current);
        ivRef.current = null;
        setRunning(false);

        try{
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification(nextPhase === "work" ? "집중 끝!" : "휴식 끝!", {
              body: nextPhase === "work" ? "휴식으로 넘어가자" : "다시 집중 시작!"
            });
          }
        }catch{}

        if (nextPhase === "work") sessionsRef.current += 1;
        try { localStorage.setItem(LS_KEY, JSON.stringify({ phase: nextPhase, endAt: Date.now(), running: false, sessions: sessionsRef.current })); } catch {}
        // auto switch
        setTimeout(() => startPhase(nextPhase === "work" ? "rest" : "work"), 600);
      }
    }, 250);
  };

  const stop = () => {
    try { localStorage.setItem(LS_KEY, JSON.stringify({ phase: "ready", endAt: 0, running: false, sessions: 0 })); } catch {}
    setRunning(false);
    setPhase("ready");
    setRemaining(0);
    sessionsRef.current = 0;
    if (ivRef.current) clearInterval(ivRef.current);
    ivRef.current = null;
  };

  const requestPerm = async () => {
    if (!("Notification" in window)) return alert("이 브라우저는 알림을 지원하지 않아.");
    try {
      const p = await Notification.requestPermission();
      if (p === "granted") alert("알림 권한 허용됨!");
      else alert("알림 권한이 허용되지 않았어.");
    } catch { alert("알림 권한 요청 실패"); }
  };

  useEffect(() => () => { if (ivRef.current) clearInterval(ivRef.current); }, []);

  const phaseLabel = useMemo(() => {
    if (phase === "work") return "집중";
    if (phase === "rest") return "휴식";
    return "대기";
  }, [phase]);

  return (
    <Page title="집중 모드">
      <div className="card">
        <div className="sectionTitle">설정</div>
        <div className="row">
          <label>집중</label>
          <input value={workMin} onChange={(e)=>setWorkMin(e.target.value)} inputMode="numeric" placeholder="25" disabled={phase!=="ready"} />
        </div>
        <div className="row">
          <label>휴식</label>
          <input value={restMin} onChange={(e)=>setRestMin(e.target.value)} inputMode="numeric" placeholder="5" disabled={phase!=="ready"} />
        </div>

        <div className="btnRow">
          <button className="primaryBtn" onClick={() => startPhase("work")} type="button" disabled={phase!=="ready"}>
            시작
          </button>
          <button className="secondaryBtn" onClick={requestPerm} type="button">알림 권한</button>
        </div>
        <div className="muted" style={{ paddingTop: 6 }}>
          * 종료되면 자동으로 다음 단계(집중↔휴식)로 넘어가요.
        </div>
      </div>

      <ResultCard
        label="상태"
        value={phaseLabel + (running ? " 진행 중" : "")}
        sub={phase === "ready" ? "시작을 누르면 집중(Work)부터" : `남은 시간 ${fmt(remaining)}`}
        right={
          <button className="copyBtn" onClick={stop} type="button">중지</button>
        }
      />

      <div className="card">
        <div className="sectionTitle">완료한 집중 세션</div>
        <div className="bigNumber">{sessionsRef.current}</div>
        <div className="muted">집중(Work) 타이머가 끝날 때마다 +1</div>
      </div>
    </Page>
  );
}
