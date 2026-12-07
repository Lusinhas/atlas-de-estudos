import { current } from "~/features/reading/experiment";

export function Meter({
  base,
  volts,
  ohms,
  setVolts,
  setOhms,
}: {
  base: { volts: number; ohms: number };
  volts: number;
  ohms: number;
  setVolts: (value: number) => void;
  setOhms: (value: number) => void;
}) {
  return (
    <>
      <label className="st-pilot-range">
        <span className="label">Tensão · {volts} V</span>
        <input
          type="range"
          min={1}
          max={24}
          value={volts}
          onChange={(e) => setVolts(Number(e.target.value))}
        />
      </label>
      <label className="st-pilot-range">
        <span className="label">Resistência · {ohms} Ω</span>
        <input
          type="range"
          min={1}
          max={24}
          value={ohms}
          onChange={(e) => setOhms(Number(e.target.value))}
        />
      </label>
      <div className="st-pilot-table">
        <table className="table">
          <caption>Medidas do circuito</caption>
          <thead>
            <tr>
              {["Situação", "Tensão", "Resistência", "Corrente"].map((label) => (
                <th key={label}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>Inicial</th>
              <td>{base.volts} V</td>
              <td>{base.ohms} Ω</td>
              <td>{current(base.volts, base.ohms)} A</td>
            </tr>
            <tr>
              <th>Situação proposta</th>
              <td>{volts} V</td>
              <td>{ohms} Ω</td>
              <td>{current(volts, ohms)} A</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
