import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Splash() {
  const nav = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => {
      nav("/home", { replace: true });
    }, 4000);
    return () => clearTimeout(t);
  }, [nav]);

  return (
    <div className="splash">
      <div className="splashInner" aria-label="MAX APP 로딩">
        <div className="splashWord">MAX APP</div>
        <div className="splashGlow" aria-hidden />
      </div>
    </div>
  );
}
