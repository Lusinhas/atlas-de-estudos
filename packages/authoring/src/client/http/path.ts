const invalidPath = "Informe um caminho relativo à administração.";

export function adminPath(path: string) {
  if (!path || path.trim() !== path || /[\\#\r\n\t]/.test(path)) {
    throw new TypeError(invalidPath);
  }

  const route = path.replace(/^\//, "");
  const [pathname] = route.split("?", 1);

  if (!pathname || /^[a-z][\w+.-]*:/i.test(route)) {
    throw new TypeError(invalidPath);
  }

  for (const segment of pathname.split("/")) {
    const value = decodeURIComponent(segment);

    if (!value || value === "." || value === ".." || /[\\/]/.test(value)) {
      throw new TypeError(invalidPath);
    }
  }

  return `/api/admin/${route}`;
}
