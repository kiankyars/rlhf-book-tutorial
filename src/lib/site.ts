export function withBase(path: string) {
  const base = import.meta.env.BASE_URL ?? "/";
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  if (base === "/") {
    return normalizedPath;
  }

  return `${base.replace(/\/$/, "")}${normalizedPath}`;
}
