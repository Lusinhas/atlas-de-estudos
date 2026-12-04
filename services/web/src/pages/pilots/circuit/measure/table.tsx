import { type Circuit, current, measure } from "./model";

interface Props {
  base: Circuit;
  target: Circuit;
  actual: Circuit;
}

export function Measurements({ base, target, actual }: Props) {
  const readings: [string, Circuit][] = [
    ["Inicial", base],
    ["Situação proposta", target],
  ];

  if (actual.volts !== target.volts || actual.ohms !== target.ohms) {
    readings.push(["Sua exploração", actual]);
  }

  return (
    <table className="pilotTable">
      <caption>Medidas do circuito</caption>
      <thead>
        <tr>
          <th scope="col">Situação</th>
          <th scope="col">Tensão</th>
          <th scope="col">Resistência</th>
          <th scope="col">Corrente</th>
        </tr>
      </thead>
      <tbody>
        {readings.map(([name, circuit]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td>{circuit.volts} V</td>
            <td>{circuit.ohms} Ω</td>
            <td>{measure(current(circuit))} A</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
