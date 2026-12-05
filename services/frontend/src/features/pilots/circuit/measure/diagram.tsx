import { useId } from "react";
import { type Circuit, current, measure } from "./model";

export function Diagram({ circuit }: { circuit: Circuit }) {
  const title = useId();
  const { volts, ohms } = circuit;
  const description =
    `Fonte de ${volts} V em série com resistor de ${ohms} Ω. ` +
    `Corrente de ${measure(current(circuit))} A.`;

  return (
    <svg
      className="pilotCircuit"
      viewBox="0 0 360 134"
      role="img"
      aria-labelledby={title}
    >
      <title id={title}>{description}</title>
      <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
        <path d="M59 61V37H142 M218 37H303V104H59V78" />
        <rect x="142" y="26" width="76" height="22" rx="3" fill="#dce9fc" />
        <path d="M43 61H75 M50 77H68 M179 104h-31m8-6-8 6 8 6" />
      </g>
      <g fill="currentColor" textAnchor="middle">
        <text x="179" y="19">
          R = {ohms} Ω
        </text>
        <text x="98" y="75">
          {volts} V
        </text>
        <text x="211" y="96">
          I = {measure(current(circuit))} A
        </text>
        <text x="35" y="60">
          +
        </text>
        <text x="37" y="84">
          −
        </text>
      </g>
    </svg>
  );
}
