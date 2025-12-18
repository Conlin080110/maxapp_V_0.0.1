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

export default function DeliverySplit() {
  const [people, setPeople] = useState("2");
  const [deliveryFee, setDeliveryFee] = useState("3000");
  const [items, setItems] = useState([{ name: "메뉴1", price: "12000" }]);

  const totalItem = useMemo(() => items.reduce((s, it) => s + toNum(it.price), 0), [items]);
  const p = Math.max(1, toNum(people));
  const fee = toNum(deliveryFee);
  const perFee = Math.ceil(fee / p);
  const perAvg = Math.ceil((totalItem + fee) / p);

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      alert("복사했어요!");
    } catch {
      alert("복사 실패. 브라우저 권한을 확인해줘.");
    }
  };

  return (
    <Page title="배달비 나누기">
      <div className="card">
        <div className="row">
          <label>인원</label>
          <input value={people} onChange={(e) => setPeople(e.target.value)} inputMode="numeric" placeholder="예: 3" />
        </div>
        <div className="row">
          <label>배달비</label>
          <input value={deliveryFee} onChange={(e) => setDeliveryFee(e.target.value)} inputMode="numeric" placeholder="예: 3000" />
        </div>

        <div className="divider" />

        <div className="sectionTitle">메뉴</div>
        {items.map((it, idx) => (
          <div className="row2" key={idx}>
            <input
              className="inputHalf"
              value={it.name}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...next[idx], name: e.target.value };
                setItems(next);
              }}
              placeholder="이름"
            />
            <input
              className="inputHalf"
              value={it.price}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...next[idx], price: e.target.value };
                setItems(next);
              }}
              placeholder="가격"
              inputMode="numeric"
            />
            <button className="miniBtn" onClick={() => setItems(items.filter((_, i) => i !== idx))} disabled={items.length === 1} title="삭제" type="button">
              ✕
            </button>
          </div>
        ))}

        <button className="ghostBtn" onClick={() => setItems([...items, { name: `메뉴${items.length + 1}`, price: "" }])} type="button">
          + 메뉴 추가
        </button>
      </div>

      <ResultCard
        label="배달비 1인 부담"
        value={`${fmt(perFee)}원`}
        sub={`총 메뉴 ${fmt(totalItem)}원`}
        right={<button className="copyBtn" onClick={() => copyText(`배달비 1인 ${fmt(perFee)}원`)} type="button">복사</button>}
      />
      <ResultCard
        label="전체 평균 1인 부담"
        value={`${fmt(perAvg)}원`}
        sub="(메뉴+배달비를 인원수로 나눔)"
        right={<button className="copyBtn" onClick={() => copyText(`1인 평균 ${fmt(perAvg)}원 (메뉴+배달비 포함)`)} type="button">복사</button>}
      />
    </Page>
  );
}
