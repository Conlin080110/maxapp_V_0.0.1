import { useMemo, useState } from "react";
import Page from "../components/Page.jsx";
import ResultCard from "../components/ResultCard.jsx";

const PICK_RECENT = "maxapp_pickfood_recent_v1";
const PICK_FAVS = "maxapp_pickfood_favs_v1";
function safeParse(s, fb){ try{ const v=JSON.parse(s); return v ?? fb; }catch{ return fb; } }
function loadList(key, fb){ try{ return safeParse(localStorage.getItem(key), fb); }catch{ return fb; } }
function saveList(key, v){ try{ localStorage.setItem(key, JSON.stringify(v)); }catch{} }


const POOL = [
  { name: "국밥", tags: ["국물", "든든"] },
  { name: "라멘", tags: ["국물", "면"] },
  { name: "우동", tags: ["국물", "면"] },
  { name: "쌀국수", tags: ["국물", "면"] },
  { name: "마라탕", tags: ["국물", "매움"] },
  { name: "김치찌개", tags: ["국물", "매움"] },
  { name: "순두부찌개", tags: ["국물", "매움"] },
  { name: "부대찌개", tags: ["국물", "든든"] },
  { name: "갈비탕", tags: ["국물", "든든"] },
  { name: "냉면", tags: ["면"] },
  { name: "파스타", tags: ["면"] },
  { name: "짜장면", tags: ["면"] },
  { name: "짬뽕", tags: ["국물", "면", "매움"] },
  { name: "쭈꾸미", tags: ["매움", "든든"] },
  { name: "제육볶음", tags: ["매움", "든든"] },
  { name: "돈까스", tags: ["기름짐", "든든"] },
  { name: "치킨", tags: ["기름짐"] },
  { name: "피자", tags: ["기름짐", "든든"] },
  { name: "햄버거", tags: ["기름짐"] },
  { name: "샌드위치", tags: ["가벼움"] },
  { name: "샐러드", tags: ["가벼움"] },
  { name: "초밥", tags: ["가벼움"] },
  { name: "포케", tags: ["가벼움"] },
  { name: "비빔밥", tags: ["든든"] },
  { name: "불고기", tags: ["든든"] },
  { name: "삼겹살", tags: ["기름짐", "든든"] },
  { name: "떡볶이", tags: ["매움"] },
  { name: "김밥", tags: ["가벼움"] },
  { name: "카레", tags: ["든든"] },
  { name: "타코/부리또", tags: ["든든"] }
  // 추가 메뉴
  { name: "초밥", tags: ["담백"] },
  { name: "회덮밥", tags: ["담백", "든든"] },
  { name: "비빔밥", tags: ["담백", "든든"] },
  { name: "돈까스", tags: ["기름짐", "든든"] },
  { name: "치킨", tags: ["기름짐", "든든"] },
  { name: "피자", tags: ["기름짐"] },
  { name: "샐러드", tags: ["담백"] },
  { name: "샌드위치", tags: ["담백"] },
  { name: "햄버거", tags: ["기름짐"] },
  { name: "떡볶이", tags: ["매움"] },
  { name: "제육볶음", tags: ["매움", "든든"] },
  { name: "불고기", tags: ["든든"] },
  { name: "카레", tags: ["든든"] },
  { name: "타코", tags: ["담백"] },
  { name: "케밥", tags: ["든든"] },
  { name: "쭈꾸미볶음", tags: ["매움"] },
  { name: "순대국", tags: ["국물", "든든"] },
  { name: "칼국수", tags: ["국물", "면"] },
  { name: "만두", tags: ["담백"] },
  { name: "오코노미야키", tags: ["기름짐"] },

];

export default function PickFood() {
  const [banSoup, setBanSoup] = useState(false);
  const [banSpicy, setBanSpicy] = useState(false);
  const [banGreasy, setBanGreasy] = useState(false);
  const [result, setResult] = useState("");
  const [query, setQuery] = useState("");
  const [favs, setFavs] = useState(() => loadList(PICK_FAVS, []));
  const [recent, setRecent] = useState(() => loadList(PICK_RECENT, []));

  const filtered = useMemo(() => {
    return POOL.filter((x) => {
      const q = (query || "").trim();
      if (q && !String(x.name).includes(q)) return false;
      if (banSoup && x.tags.includes("국물")) return false;
      if (banSpicy && x.tags.includes("매움")) return false;
      if (banGreasy && x.tags.includes("기름짐")) return false;
      return true;
    });
  }, [banSoup, banSpicy, banGreasy]);

  const pick = () => {
    const list = filtered.length ? filtered : POOL;
    const r = list[Math.floor(Math.random() * list.length)];
    setResult(r.name);
  };

  
  const toggleFav = (name) => {
    setFavs((prev) => {
      const has = prev.includes(name);
      const next = has ? prev.filter((x) => x !== name) : [name, ...prev];
      saveList(PICK_FAVS, next);
      return next;
    });
  };

  const usePreset = (name) => {
    setResult(name);
    setRecent((prev) => {
      const next = [name, ...prev.filter((v) => v !== name)].slice(0, 10);
      saveList(PICK_RECENT, next);
      return next;
    });
  };

const reset = () => {
    setBanSoup(false);
    setBanSpicy(false);
    setBanGreasy(false);
    setResult("");
  };

  return (
    <Page title="뭐먹지">
      <div className="card">
        <div className="sectionTitle">검색</div>
        <div className="row">
          <label>메뉴</label>
          <input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="예: 국밥, 파스타, 초밥" />
        </div>

        {favs.length > 0 && (
          <div style={{ paddingTop: 6 }}>
            <div className="sectionTitle">즐겨찾기</div>
            <div className="chipRow">
              {favs.slice(0, 10).map((n) => (
                <button key={n} className="chip" type="button" onClick={() => usePreset(n)}>{n}</button>
              ))}
            </div>
          </div>
        )}

        {recent.length > 0 && (
          <div style={{ paddingTop: 6 }}>
            <div className="sectionTitle">최근 선택</div>
            <div className="chipRow">
              {recent.slice(0, 10).map((n) => (
                <button key={n} className="chip" type="button" onClick={() => usePreset(n)}>{n}</button>
              ))}
            </div>
          </div>
        )}

        <div className="sectionTitle">빼고 싶은 조건</div>

        <label className="toggle">
          <input type="checkbox" checked={banSoup} onChange={(e) => setBanSoup(e.target.checked)} />
          <span>국물 제외</span>
        </label>
        <label className="toggle">
          <input type="checkbox" checked={banSpicy} onChange={(e) => setBanSpicy(e.target.checked)} />
          <span>매운 거 제외</span>
        </label>
        <label className="toggle">
          <input type="checkbox" checked={banGreasy} onChange={(e) => setBanGreasy(e.target.checked)} />
          <span>기름진 거 제외</span>
        </label>

        <div className="btnRow">
          <button className="primaryBtn" onClick={pick} type="button">결정하기</button>
          <button className="secondaryBtn" onClick={reset} type="button">초기화</button>
        </div>

        <div className="muted" style={{ paddingTop: 6 }}>
          후보: <b>{filtered.length || POOL.length}</b>개
        </div>
      </div>

      <ResultCard label="오늘의 선택" value={result || "—"} sub={result ? "이제 고민 금지 😎" : "조건을 고르고 ‘결정하기’를 눌러봐"} />
      {result && (
        <div className="btnRow" style={{ marginTop: 10 }}>
          <button className="secondaryBtn" type="button" onClick={() => toggleFav(result)}>
            {favs.includes(result) ? "★ 즐겨찾기 해제" : "☆ 즐겨찾기 추가"}
          </button>
        </div>
      )}
    </Page>
  );
}
