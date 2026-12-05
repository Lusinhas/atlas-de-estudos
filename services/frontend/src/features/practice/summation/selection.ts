export function formatSum(codes: string[]) {
  return String(codes.reduce((sum, code) => sum + Number(code), 0)).padStart(2, "0");
}

export function included(total: string, codes: string[]) {
  if (!/^\d{1,3}$/u.test(total) || Number(total) > Number(formatSum(codes))) {
    return [];
  }

  return codes.filter((code) => (Number(total) & Number(code)) !== 0);
}

export function selectedSum(total: string, codes: string[]) {
  return selectedValue(included(total, codes));
}

export function normalized(total: string, codes: string[]) {
  return /^\d{1,3}$/u.test(total) && Number(total) <= Number(formatSum(codes))
    ? Number(total).toString().padStart(2, "0")
    : "";
}

export function toggle(total: string, codes: string[], code: string) {
  const active = new Set(included(total, codes));

  if (active.has(code)) {
    active.delete(code);
  } else {
    active.add(code);
  }

  return selectedValue([...active]);
}

function selectedValue(codes: string[]) {
  return codes.length ? formatSum(codes) : "";
}
