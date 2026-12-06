export const marker = crypto.randomUUID();
export const unavailable = async () => {
  throw new Error(marker);
};
export const bindings = {
  API: { fetch: unavailable },
  ASSETS: { fetch: unavailable },
};
export const observed = { ...bindings, ATLAS_MONITORING: "1" };
export function request(path: string, method = "GET") {
  return new Request(`https://atlas.example${path}`, {
    method,
    headers: {
      cookie: `atlas_admin_session=${marker}`,
      referer: `https://x/${marker}`,
      "x-request-id": marker,
    },
    body: method === "POST" ? marker : undefined,
  });
}
