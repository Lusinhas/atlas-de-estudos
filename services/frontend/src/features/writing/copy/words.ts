export function copyDate(at: string) {
  const date = new Date(at);

  if (!Number.isFinite(date.getTime())) {
    return "data desconhecida";
  }

  const day = date.toLocaleDateString("pt-BR");
  const time = date.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${day} às ${time}`;
}

export function copyLink(path: string, copyId: string) {
  return `${path}?${new URLSearchParams({ copia: copyId })}`;
}
