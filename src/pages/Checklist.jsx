import { useEffect, useMemo, useState } from "react";
import Page from "../components/Page.jsx";

const LS_KEY = "maxapp_checklist_v1";
const LS_SUGGEST = "maxapp_checklist_suggest_v1";
const LS_FAVS = "maxapp_checklist_favs_v1";

function safeParse(s, fb){
  try { const v = JSON.parse(s); return v ?? fb; } catch { return fb; }
}
function load(key, fb){
  try { return safeParse(localStorage.getItem(key), fb); } catch { return fb; }
}
function save(key, v){
  try { localStorage.setItem(key, JSON.stringify(v)); } catch {}
}

export default function Checklist() {
  const [text, setText] = useState("");
  const [items, setItems] = useState([]); // {id, text, done, ts}
  const [favTexts, setFavTexts] = useState(() => load(LS_FAVS, []));
  const [suggestMap, setSuggestMap] = useState(() => load(LS_SUGGEST, {}));

  useEffect(() => {
    setItems(load(LS_KEY, []));
  }, []);

  useEffect(() => {
    save(LS_KEY, items);
  }, [items]);

  useEffect(() => {
    save(LS_FAVS, favTexts);
  }, [favTexts]);

  useEffect(() => {
    save(LS_SUGGEST, suggestMap);
  }, [suggestMap]);

  const suggestions = useMemo(() => {
    const entries = Object.entries(suggestMap || {}).filter(([k]) => k && k.length <= 40);
    entries.sort((a,b) => (b[1]||0) - (a[1]||0));
    const list = entries.map(([k]) => k);
    // include favorites first
    const merged = [...favTexts, ...list.filter(x => !favTexts.includes(x))];
    return merged.slice(0, 40);
  }, [suggestMap, favTexts]);

  const addByText = (raw) => {
    const t = (raw || "").trim();
    if (!t) return;
    const id = crypto?.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
    setItems((prev) => [{ id, text: t, done: false, ts: Date.now() }, ...prev]);
    setText("");
    setSuggestMap((prev) => ({ ...(prev || {}), [t]: ((prev||{})[t] || 0) + 1 }));
  };

  const add = () => addByText(text);

  const toggle = (id) => {
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
  };

  const removeItem = (id) => setItems((prev) => prev.filter((x) => x.id !== id));

  const clearDone = () => {
    if (!confirm("완료 항목을 삭제할까?")) return;
    setItems((prev) => prev.filter((x) => !x.done));
  };

  const toggleFavText = (t) => {
    setFavTexts((prev) => {
      const has = prev.includes(t);
      const next = has ? prev.filter((x) => x !== t) : [t, ...prev];
      return next.slice(0, 30);
    });
  };

  const sorted = useMemo(() => {
    const undone = items.filter((x) => !x.done);
    const done = items.filter((x) => x.done);
    // favorites appear on top in undone
    const favSet = new Set(favTexts);
    undone.sort((a,b) => (favSet.has(b.text) ? 1:0) - (favSet.has(a.text) ? 1:0) || (b.ts - a.ts));
    done.sort((a,b) => b.ts - a.ts);
    return { undone, done };
  }, [items, favTexts]);

  return (
    <Page title="체크리스트">
      {favTexts.length > 0 && (
        <div className="card">
          <div className="sectionTitle">자주 쓰는 옵션 (상단 고정)</div>
          <div className="chipRow">
            {favTexts.slice(0, 12).map((t) => (
              <button key={t} className="chip" type="button" onClick={() => addByText(t)}>{t}</button>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <div className="sectionTitle">추가</div>
        <div className="row">
          <label>할 일</label>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="예: 우유 사기"
            list="checkSuggestions"
            onKeyDown={(e) => { if (e.key === "Enter") add(); }}
          />
          <datalist id="checkSuggestions">
            {suggestions.map((s) => <option key={s} value={s} />)}
          </datalist>
        </div>
        <div className="btnRow">
          <button className="primaryBtn" onClick={add} type="button">추가</button>
          <button className="secondaryBtn" onClick={clearDone} type="button">완료 삭제</button>
        </div>
      </div>

      <div className="card">
        <div className="sectionTitle">미완료 ({sorted.undone.length})</div>
        {sorted.undone.length === 0 ? (
          <div className="muted">미완료 항목이 없어요.</div>
        ) : (
          sorted.undone.map((x) => (
            <div className="todoRow" key={x.id}>
              <button className={"checkBtn " + (x.done ? "on" : "")} onClick={() => toggle(x.id)} type="button" aria-label="toggle">
                {x.done ? "✓" : ""}
              </button>
              <div className="todoText">{x.text}</div>
              <button className="iconBtn" type="button" onClick={() => toggleFavText(x.text)} title="즐겨찾기">
                {favTexts.includes(x.text) ? "★" : "☆"}
              </button>
              <button className="iconBtn" type="button" onClick={() => removeItem(x.id)} title="삭제">✕</button>
            </div>
          ))
        )}
      </div>

      <div className="card">
        <div className="sectionTitle">완료 ({sorted.done.length})</div>
        {sorted.done.length === 0 ? (
          <div className="muted">완료 항목이 없어요.</div>
        ) : (
          sorted.done.slice(0, 30).map((x) => (
            <div className="todoRow" key={x.id}>
              <button className={"checkBtn " + (x.done ? "on" : "")} onClick={() => toggle(x.id)} type="button" aria-label="toggle">
                {x.done ? "✓" : ""}
              </button>
              <div className="todoText done">{x.text}</div>
              <button className="iconBtn" type="button" onClick={() => removeItem(x.id)} title="삭제">✕</button>
            </div>
          ))
        )}
      </div>
    </Page>
  );
}
