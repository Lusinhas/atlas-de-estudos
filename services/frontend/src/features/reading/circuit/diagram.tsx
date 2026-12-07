export function CircuitDiagram({
  volts,
  ohms,
  amps,
}: {
  volts: number;
  ohms: number;
  amps: string;
}) {
  return (
    <svg
      className="st-circuit"
      viewBox="0 0 448 166"
      role="img"
      aria-label={`Circuito de ${volts} volts e resistência de ${ohms} ohms`}
    >
      <g fill="none" stroke="currentColor" strokeWidth="3">
        <path d="M74 76V46H178M274 46H376V132H74V97M55 77H92M64 96H84" />
        <rect className="st-circuit-resistor" x="178" y="32" width="96" height="28" />
        <path d="m197 124-12 8 12 8" />
      </g>
      <g textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="650">
        <text x="226" y="24">
          R = {ohms} Ω
        </text>
        <text x="124" y="94">
          {volts} V
        </text>
        <text x="257" y="121">
          I = {amps} A
        </text>
        <text x="45" y="74">
          +
        </text>
        <text x="45" y="104">
          −
        </text>
      </g>
    </svg>
  );
}
