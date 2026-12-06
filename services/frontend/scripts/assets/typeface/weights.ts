// Deslocamentos da matriz leve. Os pontos 1 e 3 definem a haste, 5 e 7 a barra.
// O ponto fantasma 9 preserva a largura de avanço. O contorno entre eles usa IUP.
const lightMaster = [
  { point: 1, x: 27, y: 0 },
  { point: 3, x: -75, y: 0 },
  { point: 5, x: 4, y: 0 },
  { point: 7, x: -52, y: 79 },
  { point: 9, x: -48, y: 0 },
];

export function interpolateCrossbar(table: Buffer, glyph: number) {
  const glyphs = table.readUInt16BE(12);
  if (
    table.readUInt32BE(0) !== 0x10000 ||
    table.readUInt16BE(4) !== 1 ||
    glyph < 0 ||
    glyph >= glyphs
  ) {
    throw new Error("A matriz de Atlas Incisa precisa do eixo de peso e da letra T.");
  }

  const longOffsets = (table.readUInt16BE(14) & 1) !== 0;
  const base = table.readUInt32BE(16);
  const address = (index: number) =>
    base +
    (longOffsets
      ? table.readUInt32BE(20 + 4 * index)
      : 2 * table.readUInt16BE(20 + 2 * index));
  const tuple = table.subarray(address(glyph), address(glyph + 1));

  // Uma tupla com pico compartilhado e índices de pontos privados (OpenType gvar).
  const start = tuple.readUInt16BE(2);
  if (tuple.readUInt16BE(0) !== 1 || start !== 8 || tuple.readUInt16BE(6) !== 0x2000) {
    throw new Error("A matriz de peso do T mudou de formato.");
  }

  const count = lightMaster.length;
  const last = count - 1;
  const points = lightMaster.map(
    ({ point }, i) => point - (lightMaster[i - 1]?.point ?? 0),
  );
  const packed = Buffer.from([
    count,
    last,
    ...points,
    last,
    ...lightMaster.map(({ x }) => x),
    last,
    ...lightMaster.map(({ y }) => y),
  ]);

  if (start + packed.length > tuple.length) {
    throw new Error("O registro não comporta os apoios da barra do T.");
  }

  tuple.writeUInt16BE(packed.length, 4);
  packed.copy(tuple, start);
  tuple.fill(0, start + packed.length);
}
