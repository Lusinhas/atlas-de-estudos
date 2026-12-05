const platforms: [RegExp, string][] = [
  [/Android/i, "Android"],
  [/iPhone|iPad/i, "iPhone/iPad"],
  [/Mac/i, "Mac"],
  [/Windows|Win32/i, "Windows"],
];

export function createDeviceId(): string {
  return crypto.randomUUID();
}

export function createDeviceName(): string {
  const agent = globalThis.navigator?.userAgent;
  const detected = platforms.find(([pattern]) => pattern.test(agent ?? ""));
  const platform = detected?.[1] ?? (agent ? "Navegador" : "Servidor");

  return [platform, new Date().toLocaleDateString("pt-BR")].join(" · ");
}
