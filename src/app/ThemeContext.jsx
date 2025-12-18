import { createContext, useContext, useEffect, useMemo, useState } from "react";

const MODE_KEY = "conven_mode_v1";
const ThemeContext = createContext(null);

function readLS(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ?? fallback;
  } catch {
    return fallback;
  }
}
function writeLS(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => readLS(MODE_KEY, "dark"));

  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    writeLS(MODE_KEY, mode);
  }, [mode]);

  const value = useMemo(() => ({ mode, setMode }), [mode]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const v = useContext(ThemeContext);
  if (!v) throw new Error("useTheme must be used within ThemeProvider");
  return v;
}
