import { useMemo, useState } from "react";
import Page from "../components/Page.jsx";
import ResultCard from "../components/ResultCard.jsx";

function toNum(v) {
  const n = Number(String(v).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : 0;
}
function fmt(n) {
  return n.toLocaleString("ko-KR");
}

export default function SettleUp() {
  const [members, setMembers] = useState(["A", "B", "C"]);
  const [paid, setPaid] = useState({ A: "0", B: "0", C: "0" });

  const total = useMemo(() => members.reduce((s, m) => s + toNum(paid[m] ?? 0), 0), [members, paid]);
  const per = useMemo(() => (members.length ? total / members.length : 0), [total, members.length]);

  const transfers = useMemo(() => {
    const balances = members.map((m) => ({ name: m, bal: toNum(paid[m] ?? 0) - per }));
    const recv = balances.filter((x) => x.bal > 1e-6).sort((a, b) => b.bal - a.bal);
    const pay = balances.filter((x) => x.bal < -1e-6).sort((a, b) => a.bal - b.bal);

    const res = [];
    let i = 0, j = 0;
    while (i < pay.length && j < recv.length) {
      const give = Math.min(-pay[i].bal, recv[j].bal);
      if (give > 1e-6) res.push({ from: pay[i].name, to: recv[j].name, amount: give });
      pay[i].bal += give;
      recv[j].bal -= give;
      if (pay[i].bal > -1e-6) i++;
      if (recv[j].bal < 1e-6) j++;
    }
    return res;
  }, [members, paid, per]);

  const copyAll = async () => {
    const lines = transfers.length ? transfers.map((t) => `${t.from} → ${t.to} : ${fmt(Math.round(t.amount))}원`).join("\n") : "정산할 내용 없음";
    try {
      await navigator.clipboard.writeText(lines);
      alert("정산 결과를 복사했어요!");
    } catch {
      alert("복사 실패. 브라우저 권한을 확인해줘.");
    }
  };

  return (
    <Page title="정산">
      <div className="card">
        <div className="sectionTitle">멤버 & 각자 결제</div>

        {members.map((m) => (
          <div className="row2" key={m}>
            <input
              className="inputHalf"
              value={m}
              onChange={(e) => {
                const nextName = (e.target.value || m).trim();
                if (!nextName) return;

                const nextMembers = members.map((x) => (x === m ? nextName : x));
                const nextPaid = { ...paid };
                nextPaid[nextName] = nextPaid[m] ?? "0";
                if (nextName !== m) delete nextPaid[m];

                setMembers(nextMembers);
                setPaid(nextPaid);
              }}
              placeholder="이름"
            />
            <input className="inputHalf" value={paid[m] ?? "0"} onChange={(e) => setPaid({ ...paid, [m]: e.target.value })} inputMode="numeric" placeholder="0" />
            <button
              className="miniBtn"
              onClick={() => {
                if (members.length <= 2) return;
                const nextMembers = members.filter((x) => x !== m);
                const nextPaid = { ...paid };
                delete nextPaid[m];
                setMembers(nextMembers);
                setPaid(nextPaid);
              }}
              disabled={members.length <= 2}
              title="삭제"
              type="button"
            >
              ✕
            </button>
          </div>
        ))}

        <button
          className="ghostBtn"
          onClick={() => {
            const next = `멤버${members.length + 1}`;
            setMembers([...members, next]);
            setPaid({ ...paid, [next]: "0" });
          }}
          type="button"
        >
          + 멤버 추가
        </button>
      </div>

      <ResultCard label="총액" value={`${fmt(Math.round(total))}원`} sub={`1인 평균 ${fmt(Math.round(per))}원`} right={<button className="copyBtn" onClick={copyAll} type="button">복사</button>} />

      <div className="card">
        <div className="sectionTitle">정산 결과</div>
        {transfers.length === 0 ? (
          <div className="muted">정산할 내용이 없어요.</div>
        ) : (
          transfers.map((t, idx) => (
            <div className="line" key={idx}>
              <span><b>{t.from}</b> → <b>{t.to}</b></span>
              <span className="amount">{fmt(Math.round(t.amount))}원</span>
            </div>
          ))
        )}
      </div>
    </Page>
  );
}
