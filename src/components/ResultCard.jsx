export default function ResultCard({ label, value, sub, right }) {
  return (
    <div className="resultCard">
      <div className="resultTop">
        <div className="resultLabel">{label}</div>
        {right ? <div>{right}</div> : null}
      </div>
      <div className="resultValue">{value}</div>
      {sub ? <div className="resultSub">{sub}</div> : null}
    </div>
  );
}
