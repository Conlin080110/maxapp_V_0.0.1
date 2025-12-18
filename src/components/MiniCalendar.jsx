import { useMemo } from "react";

function ymd(d){
  const y=d.getFullYear();
  const m=String(d.getMonth()+1).padStart(2,"0");
  const day=String(d.getDate()).padStart(2,"0");
  return `${y}-${m}-${day}`;
}

export default function MiniCalendar({ marked = [] }) {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth(); // 0-based
  const first = new Date(year, month, 1);
  const startDay = first.getDay(); // 0 Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = useMemo(() => {
    const res = [];
    for (let i = 0; i < startDay; i++) res.push(null);
    for (let d = 1; d <= daysInMonth; d++) res.push(new Date(year, month, d));
    while (res.length % 7 !== 0) res.push(null);
    return res;
  }, [year, month, startDay, daysInMonth]);

  const markedSet = useMemo(() => new Set(marked), [marked]);

  const monthLabel = `${year}.${String(month + 1).padStart(2, "0")}`;

  return (
    <div className="miniCal">
      <div className="miniCalTop">
        <div className="miniCalMonth">{monthLabel}</div>
        <div className="miniCalHint">클릭해서 일정 관리</div>
      </div>
      <div className="miniCalGrid">
        {["일","월","화","수","목","금","토"].map((w) => (
          <div key={w} className="miniCalDow">{w}</div>
        ))}
        {cells.map((d, idx) => {
          if (!d) return <div key={idx} className="miniCalCell empty" />;
          const key = ymd(d);
          const isToday = ymd(d) === ymd(today);
          const isMarked = markedSet.has(key);
          return (
            <div key={idx} className={"miniCalCell" + (isToday ? " today" : "") + (isMarked ? " marked" : "")}>
              {d.getDate()}
            </div>
          );
        })}
      </div>
    </div>
  );
}
