import { useMemo, useState } from "react";
import Page from "../components/Page.jsx";
import ResultCard from "../components/ResultCard.jsx";

function toNum(v){
  const n = Number(String(v).replace(/,/g,"").trim());
  return Number.isFinite(n) ? n : 0;
}
function fmt(n){ return n.toLocaleString("ko-KR"); }

export default function QuickSplit(){
  const [total, setTotal] = useState("");
  const [people, setPeople] = useState("2");
  const [roundUp, setRoundUp] = useState(true);

  const p = useMemo(()=>Math.max(1, toNum(people)), [people]);
  const t = useMemo(()=>toNum(total), [total]);
  const raw = useMemo(()=> (p ? t/p : 0), [t,p]);
  const per = useMemo(()=> {
    if (!t) return 0;
    return roundUp ? Math.ceil(raw) : Math.round(raw);
  }, [t, raw, roundUp]);

  const copy = async () => {
    try{
      await navigator.clipboard.writeText(`총 ${fmt(t)}원 / ${p}명 = 1인 ${fmt(per)}원`);
      alert("복사했어요!");
    }catch{
      alert("복사 실패. 브라우저 권한을 확인해줘.");
    }
  };

  return (
    <Page title="빠른 금액 나누기">
      <div className="card">
        <div className="sectionTitle">입력</div>
        <div className="row">
          <label>총액</label>
          <input value={total} onChange={(e)=>setTotal(e.target.value)} inputMode="numeric" placeholder="예: 42700" />
        </div>
        <div className="row">
          <label>인원</label>
          <input value={people} onChange={(e)=>setPeople(e.target.value)} inputMode="numeric" placeholder="예: 3" />
        </div>

        <label className="toggle">
          <input type="checkbox" checked={roundUp} onChange={(e)=>setRoundUp(e.target.checked)} />
          <span>1원 단위 올림(정확히 걷기 편하게)</span>
        </label>
      </div>

      <ResultCard
        label="1인 금액"
        value={per ? `${fmt(per)}원` : "—"}
        sub={t ? `총 ${fmt(t)}원 ÷ ${p}명` : "총액과 인원을 입력해줘."}
        right={<button className="copyBtn" onClick={copy} type="button">복사</button>}
      />
    </Page>
  );
}
