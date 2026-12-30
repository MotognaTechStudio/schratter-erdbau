import { weightScale } from "@/content/fleet";

/** Barras proporcionales al peso de cada excavadora. */
export default function WeightScale() {
  const max = Math.max(...weightScale.map((machine) => machine.tonnes));

  return (
    <ul className="waage">
      {weightScale.map((machine) => (
        <li key={machine.name}>
          <div>
            <h3>{machine.name}</h3>
            <p className="klein leise">{machine.use}</p>
          </div>
          <p className="tonnen">{machine.tonnes.toLocaleString("de-AT")} t</p>
          <div className="last" style={{ width: `${(machine.tonnes / max) * 100}%` }} aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
}
