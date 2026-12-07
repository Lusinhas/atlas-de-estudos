export type Theme = "light" | "dark" | "system";

export const themeCookie = "atlas_theme";
export const themeColors = { light: "#ffffff", dark: "#151920" } as const;

export function parseTheme(value: string | null | undefined): Theme {
  return value === "light" || value === "dark" ? value : "system";
}

export function cookieTheme(header: string | null | undefined): Theme {
  const prefix = `${themeCookie}=`;
  const entry = (header ?? "")
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));

  return parseTheme(entry?.slice(prefix.length));
}

export function themeCookieValue(theme: Theme, secure: boolean) {
  const flags = `Path=/; SameSite=Lax${secure ? "; Secure" : ""}`;

  return theme === "system"
    ? `${themeCookie}=; Max-Age=0; ${flags}`
    : `${themeCookie}=${theme}; Max-Age=31536000; ${flags}`;
}
