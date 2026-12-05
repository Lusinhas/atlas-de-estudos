export interface Circuit {
  volts: number;
  ohms: number;
}

export const circuits = [
  { volts: 12, ohms: 6 },
  { volts: 9, ohms: 3 },
] as const;

export function current(circuit: Circuit) {
  return circuit.volts / circuit.ohms;
}

export function changedCircuit(index: number): Circuit {
  const [first, second] = circuits;

  return index === 0
    ? { ...first, ohms: first.ohms * 2 }
    : { ...second, volts: second.volts * 2 };
}

export function measure(value: number) {
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 }).format(value);
}
