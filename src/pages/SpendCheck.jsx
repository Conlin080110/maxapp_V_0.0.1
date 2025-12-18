import { useMemo, useState } from "react";
import Page from "../components/Page.jsx";
import ResultCard from "../components/ResultCard.jsx";

const SPEND_RECENT = "maxapp_spend_recent_v1";
const SPEND_FAVS = "maxapp_spend_favs_v1";

function safeParse(s, fb){ try{ const v=JSON.parse(s); return v ?? fb; }catch{ return fb; } }
function loadList(key, fb){ try{ return safeParse(localStorage.getItem(key), fb); }catch{ return fb; } }
function saveList(key, v){ try{ localStorage.setItem(key, JSON.stringify(v)); }catch{} }

function toNum(v) {
  const n = Number(String(v).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : 0;
}
function fmt(n) {
  return n.toLocaleString("ko-KR");
}

function grade(ratio) {
  if (ratio <= 0) return { label: "—", sub: "값을 입력해줘", emoji: "🧠" };
  if (ratio <= 0.03) return { label: "여유 👍", sub: "부담 거의 없음", emoji: "🟢" };
  if (ratio <= 0.08) return { label: "괜찮음 👍", sub: "대부분 무리 없는 수준", emoji: "🟢" };
  if (ratio <= 0.15) return { label: "고민 ⚠️", sub: "필요한 지 다시 체크", emoji: "🟡" };
  if (ratio <= 0.25) return { label: "비추 ❌", sub: "지금 사면 후회할 수 있음", emoji: "🟠" };
  return { label: "STOP 🛑", sub: "지출이 너무 큼", emoji: "🔴" };
}

export default function SpendCheck() {
  const [item, setItem] = useState("");
  const [price, setPrice] = useState("");
  const [budget, setBudget] = useState("");
  const [mustBuy, setMustBuy] = useState(false);

  const [recent, setRecent] = useState(() => loadList(SPEND_RECENT, [])); // {item, price, budget, mustBuy, ts}
  const [favs, setFavs] = useState(() => loadList(SPEND_FAVS, []));

  const ratio = useMemo(() => {
    const p = toNum(price);
    const b = toNum(budget);
    if (!p || !b) return 0;
    return p / b;
  }, [price, budget]);

  const verdict = useMemo(() => {
    const base = grade(ratio);
    if (!mustBuy) return base;
    // 필수 구매면 한 단계 완화
    const map = { "STOP 🛑": "비추 ❌", "비추 ❌": "고민 ⚠️", "고민 ⚠️": "괜찮음 👍" };
    return { ...base, label: map[base.label] || base.label, sub: "필수 구매 체크 반영: " + base.sub };
  }, [ratio, mustBuy]);

  const saveCurrent = () => {
    const name = (item || "").trim();
    if (!name) return alert("물건/서비스 이름을 입력해줘.");
    const entry = { item: name, price: toNum(price), budget: toNum(budget), mustBuy: !!mustBuy, ts: Date.now() };
    setRecent((prev) => {
      const next = [entry, ...prev.filter((e) => e.item !== name)].slice(0, 20);
      saveList(SPEND_RECENT, next);
      return next;
    });
  };

  const applyEntry = (e) => {
    setItem(e.item || "");
    setPrice(e.price ? String(e.price) : "");
    setBudget(e.budget ? String(e.budget) : "");
    setMustBuy(!!e.mustBuy);
  };

  const toggleFav = () => {
    const name = (item || "").trim();
    if (!name) return;
    const entry = { item: name, price: toNum(price), budget: toNum(budget), mustBuy: !!mustBuy, ts: Date.now() };
    setFavs((prev) => {
      const has = prev.some((x) => x.item === name);
      const next = has ? prev.filter((x) => x.item !== name) : [entry, ...prev].slice(0, 20);
      saveList(SPEND_FAVS, next);
      return next;
    });
  };

  const isFav = favs.some((x) => x.item === (item || "").trim());
  const suggestions = Array.from(new Set([...favs.map((x) => x.item), ...recent.map((x) => x.item)])).slice(0, 40);

  return (
    <Page title="사도 되나?">
      {favs.length > 0 && (
        <div className="card">
          <div className="sectionTitle">자주 쓰는 옵션 (즐겨찾기)</div>
          <div className="chipRow">
            {favs.slice(0, 12).map((e) => (
              <button key={e.item} className="chip" type="button" onClick={() => applyEntry(e)}>
                {e.item}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <div className="sectionTitle">입력</div>

        <div className="row">
          <label>물건/서비스</label>
          <input value={item} onChange={(e) => setItem(e.target.value)} placeholder="예: 이어폰" list="spendSuggestions" />
          <datalist id="spendSuggestions">
            {suggestions.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
        </div>

        <div className="row">
          <label>가격</label>
          <input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="numeric" placeholder="예: 59000" />
        </div>

        <div className="row">
          <label>월 가용금액</label>
          <input value={budget} onChange={(e) => setBudget(e.target.value)} inputMode="numeric" placeholder="예: 300000" />
        </div>

        <label className="toggle">
          <input type="checkbox" checked={mustBuy} onChange={(e) => setMustBuy(e.target.checked)} />
          <span>이건 필수 구매다</span>
        </label>

        <div className="btnRow">
          <button className="primaryBtn" onClick={saveCurrent} type="button">최근 저장</button>
          <button className="secondaryBtn" onClick={toggleFav} type="button">{isFav ? "★ 즐겨찾기" : "☆ 즐겨찾기"}</button>
        </div>

        <div className="muted" style={{ paddingTop: 4 }}>
          팁: ‘월 가용금액’은 용돈/월 자유지출/남는 돈 중 하나로 잡으면 돼.
        </div>
      </div>

      {recent.length > 0 && (
        <div className="card">
          <div className="sectionTitle">최근 기록</div>
          <div className="list">
            {recent.slice(0, 10).map((e) => (
              <div key={e.item} className="listRow">
                <button className="linkBtn" type="button" onClick={() => applyEntry(e)}>
                  {e.item} · {e.price ? fmt(e.price) : "—"}원
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <ResultCard
        label={`${verdict.emoji} 판단`}
        value={verdict.label}
        sub={`가격/가용금액 비율: ${(ratio * 100).toFixed(1)}% · ${verdict.sub}`}
      />
    </Page>
  );
}
