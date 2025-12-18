import { useEffect, useMemo, useState } from "react";
import { safeParse, ymd } from "../app/utils.js";

const CAL_KEY = "maxapp_calendar_v1";
const TODO_KEY = "maxapp_checklist_v1";
const MED_KEY = "conven_med_v1";
const TIMER_KEY = "maxapp_timer_v1";
const FOCUS_KEY = "maxapp_focus_v1";

function fmtMin(min) {
  const m = Math.max(0, Math.floor(min));
  if (m < 60) return `${m}분`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h}시간 ${r}분` : `${h}시간`;
}

export default function TodaySummary() {
  const today = useMemo(() => ymd(new Date()), []);
  const [data, setData] = useState({ cal: 0, todo: 0, medLeft: 0, timerLeftMin: null, focus: null });

  useEffect(() => {
    const readAll = () => {
      const cal = safeParse(localStorage.getItem(CAL_KEY), []);
      const calCount = Array.isArray(cal) ? cal.filter((x) => x?.date === today).length : 0;

      const todo = safeParse(localStorage.getItem(TODO_KEY), []);
      const todoLeft = Array.isArray(todo) ? todo.filter((x) => !x?.done).length : 0;

      const meds = safeParse(localStorage.getItem(MED_KEY), []);
      const medLeft = Array.isArray(meds) ? meds.filter((x) => !x?.days?.[today]).length : 0;

      const t = safeParse(localStorage.getItem(TIMER_KEY), null);
      let timerLeftMin = null;
      if (t?.endAt && Date.now() < t.endAt) timerLeftMin = (t.endAt - Date.now()) / 60000;

      const f = safeParse(localStorage.getItem(FOCUS_KEY), null);
      let focus = null;
      if (f?.running && f?.endAt && Date.now() < f.endAt) {
        focus = { phase: f.phase || "집중/휴식", leftMin: (f.endAt - Date.now()) / 60000, sessions: Number(f.sessions || 0) };
      } else if (f?.sessions) {
        focus = { phase: "대기", leftMin: null, sessions: Number(f.sessions || 0) };
      }

      setData({ cal: calCount, todo: todoLeft, medLeft, timerLeftMin, focus });
    };

    readAll();
    const iv = setInterval(readAll, 1000);
    return () => clearInterval(iv);
  }, [today]);

  return (
    <div className="summaryCard">
      <div className="summaryTop">
        <div className="summaryTitle">오늘 요약</div>
        <div className="summaryDate">{today}</div>
      </div>

      <div className="summaryGrid">
        <div className="summaryItem">
          <div className="k">📆 일정</div>
          <div className="v">{data.cal}개</div>
        </div>
        <div className="summaryItem">
          <div className="k">📝 할 일</div>
          <div className="v">{data.todo}개</div>
        </div>
        <div className="summaryItem">
          <div className="k">💊 복용</div>
          <div className="v">{data.medLeft}개 남음</div>
        </div>
        <div className="summaryItem">
          <div className="k">⏱️ 타이머</div>
          <div className="v">{data.timerLeftMin == null ? "없음" : fmtMin(data.timerLeftMin)}</div>
        </div>
      </div>

      <div className="summaryBottom">
        <div className="k">🎧 집중</div>
        <div className="v">
          {data.focus?.leftMin != null
            ? `${data.focus.phase} · ${fmtMin(data.focus.leftMin)} 남음 (세션 ${data.focus.sessions})`
            : `세션 ${data.focus?.sessions ?? 0}`}
        </div>
      </div>
    </div>
  );
}
