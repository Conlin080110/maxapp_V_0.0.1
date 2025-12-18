import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ThemeSheet from "./ThemeSheet.jsx";

export default function Page({ title, children, backTo = "/home" }) {
  const nav = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <div className="wrap">
      <header className="topbar">
        <button className="iconBtn" onClick={() => nav(backTo)} aria-label="back" type="button">←</button>
        <div className="topTitle">{title}</div>
        <button className="iconBtn" onClick={() => setOpen(true)} aria-label="settings" type="button">⚙️</button>
      </header>

      <main className="content">{children}</main>
      <ThemeSheet open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
