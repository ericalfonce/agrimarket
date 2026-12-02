"use client";

import { useMemo, useState } from "react";

const lots = [
  { crop: "Arabica coffee", origin: "Mbeya, Tanzania", grade: "AA", volume: "8.4 t", price: "$4.82/kg", readiness: "Ready", tone: "coffee" },
  { crop: "Hass avocado", origin: "Murang’a, Kenya", grade: "Class I", volume: "22 t", price: "$1.34/kg", readiness: "7 days", tone: "avocado" },
  { crop: "White sesame", origin: "Dodoma, Tanzania", grade: "99.95%", volume: "14 t", price: "$1.71/kg", readiness: "Ready", tone: "sesame" },
  { crop: "Fine cocoa", origin: "Bundibugyo, Uganda", grade: "Grade I", volume: "5.8 t", price: "$7.10/kg", readiness: "12 days", tone: "cocoa" },
];

export function MarketWorkspace() {
  const [filter, setFilter] = useState("All lots");
  const visible = useMemo(() => filter === "Ready now" ? lots.filter((lot) => lot.readiness === "Ready") : lots, [filter]);

  return (
    <div className="workspace">
      <div className="workspaceBar">
        <div><strong>Verified supply</strong><span>Updated today · indicative prices</span></div>
        <div className="filters" aria-label="Filter lots">
          {["All lots", "Ready now"].map((item) => <button className={filter === item ? "active" : ""} onClick={() => setFilter(item)} key={item}>{item}</button>)}
        </div>
      </div>
      <div className="lotHeader"><span>Commodity / origin</span><span>Grade</span><span>Available</span><span>Indicative</span><span>Status</span></div>
      {visible.map((lot) => (
        <article className="lotRow" key={lot.crop}>
          <div className="commodity"><i className={lot.tone} /><span><strong>{lot.crop}</strong><small>{lot.origin}</small></span></div>
          <span data-label="Grade">{lot.grade}</span><span data-label="Available">{lot.volume}</span><strong data-label="Indicative">{lot.price}</strong>
          <span className={lot.readiness === "Ready" ? "ready" : "pending"}>{lot.readiness}</span>
        </article>
      ))}
      <div className="workspaceFoot"><span>Prices are supplier indications, not AI-generated market claims.</span><button>View marketplace <b>→</b></button></div>
    </div>
  );
}
