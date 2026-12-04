export function storageSize(bytes: number) {
  const megabytes = bytes >= 1024 * 1024;
  const amount = bytes / (megabytes ? 1024 * 1024 : 1024);
  const number = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

  return `${number.format(amount)} ${megabytes ? "MiB" : "KiB"}`;
}
