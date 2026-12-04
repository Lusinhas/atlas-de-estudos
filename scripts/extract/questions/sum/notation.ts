const prefix =
  /^(?:\((\d{1,3})\)|(\d{1,3})[.)](?!\d)|(\d{1,3})\s*[–—-]\s+|(\d{1,3})$)\s*/u;

export function notation(text: string) {
  const hit = prefix.exec(text);
  const label = hit?.[1] ?? hit?.[2] ?? hit?.[3] ?? hit?.[4];

  return hit && label
    ? {
        label,
        number: Number(label),
        length: hit[0].length,
        style: hit[0].replace(/[\d\s]/gu, ""),
      }
    : null;
}
