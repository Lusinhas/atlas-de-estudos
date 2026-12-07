export type Theme = "light" | "dark" | "system";
export type Menu = "expanded" | "collapsed";

export const themeCookie = "atlas_theme";
export const menuCookie = "atlas_menu";
export const themeColors = { light: "#ffffff", dark: "#151920" } as const;

export function parseTheme(value: string | null | undefined): Theme {
  return value === "light" || value === "dark" ? value : "system";
}

export function cookieTheme(header: string | null | undefined): Theme {
  return parseTheme(readCookie(header, themeCookie));
}

export function cookieMenu(header: string | null | undefined): Menu {
  return readCookie(header, menuCookie) === "collapsed" ? "collapsed" : "expanded";
}

export function themeCookieValue(theme: Theme, secure: boolean) {
  return cookieValue(themeCookie, theme === "system" ? "" : theme, secure);
}

export function menuCookieValue(menu: Menu, secure: boolean) {
  return cookieValue(menuCookie, menu === "expanded" ? "" : menu, secure);
}

function readCookie(header: string | null | undefined, name: string) {
  const prefix = `${name}=`;
  const entry = (header ?? "")
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));

  return entry?.slice(prefix.length);
}

function cookieValue(name: string, value: string, secure: boolean) {
  const flags = `Path=/; SameSite=Lax${secure ? "; Secure" : ""}`;
  const age = value ? "Max-Age=31536000" : "Max-Age=0";

  return `${name}=${value}; ${age}; ${flags}`;
}
