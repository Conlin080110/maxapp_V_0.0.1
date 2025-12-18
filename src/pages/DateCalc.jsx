import { useMemo, useState } from "react";
import Page from "../components/Page.jsx";
import ResultCard from "../components/ResultCard.jsx";

function ymd(d){
  const y=d.getFullYear();
  const m=String(d.getMonth()+1).padStart(2,"0");
  const day=String(d.getDate()).padStart(2,"0");
  return `${y}-${m}-${day}`;
}
function addDays(dateStr, delta){
  const [y,m,d]=dateStr.split("-").map(Number);
  const dt = new Date(y, (m||1)-1, d||1);
  dt.setDate(dt.getDate() + (Number(delta)||0));
  return dt;
}

export default function DateCalc(){
  const [base, setBase] = useState(ymd(new Date()));
  const [delta, setDelta] = useState("100"); // days
  const [mode, setMode] = useState("plus"); // plus/minus

  const resultDate = useMemo(() => {
    const n = Number(delta) || 0;
    const d = addDays(base, mode === "plus" ? n : -n);
    return ymd(d);
  }, [base, delta, mode]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${base} ${mode === "plus" ? "+" : "-"} ${delta}일 = ${resultDate}`);
      alert("복사했어요!");
    } catch {
      alert("복사 실패. 브라우저 권한을 확인해줘.");
    }
  };

  return (
    <Page title="날짜 계산기">
      <div className="card">
        <div className="sectionTitle">기준 날짜</div>
        <div className="row">
          <label>날짜</label>
          <input type="date" value={base} onChange={(e)=>setBase(e.target.value)} />
        </div>

        <div className="divider" />

        <div className="sectionTitle">계산</div>
        <div className="segRow">
          <button className={"segBtn " + (mode==="plus" ? "on":"")} onClick={()=>setMode("plus")} type="button">+ 더하기</button>
          <button className={"segBtn " + (mode==="minus" ? "on":"")} onClick={()=>setMode("minus")} type="button">- 빼기</button>
        </div>
        <div className="row">
          <label>일수</label>
          <input value={delta} onChange={(e)=>setDelta(e.target.value)} inputMode="numeric" placeholder="예: 30" />
        </div>
      </div>

      <ResultCard
        label="결과 날짜"
        value={resultDate}
        sub={`${base} ${mode==="plus" ? "+" : "-"} ${Number(delta)||0}일`}
        right={<button className="copyBtn" onClick={copy} type="button">복사</button>}
      />
    </Page>
  );
}
