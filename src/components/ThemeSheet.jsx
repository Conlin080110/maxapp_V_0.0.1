import { useTheme } from "../app/ThemeContext.jsx";

export default function ThemeSheet({ open, onClose }) {
  const { mode, setMode } = useTheme();
  if (!open) return null;

  return (
    <div className="sheetBackdrop" role="dialog" aria-modal="true" onMouseDown={onClose}>
      <div className="sheet" onMouseDown={(e) => e.stopPropagation()}>
        <div className="sheetTop">
          <div className="sheetTitle">디자인 설정</div>
          <button className="iconBtn small" onClick={onClose} type="button" aria-label="close">✕</button>
        </div>

        <div className="card">
          <div className="sectionTitle">다크모드</div>
          <div className="segRow">
            <button className={"segBtn " + (mode === "dark" ? "on" : "")} onClick={() => setMode("dark")} type="button">다크</button>
            <button className={"segBtn " + (mode === "light" ? "on" : "")} onClick={() => setMode("light")} type="button">라이트</button>
          </div>
        </div>

        <div className="muted" style={{ padding: "6px 2px 0" }}>설정은 자동 저장돼요.</div>
      </div>
    </div>
  );
}
