import { type BrowserContext, expect } from "@playwright/test";

type Device = { id: string; name: string; platform: string };
type Wire = {
  collection: string;
  recordId: string;
  version: number;
  ciphertext: string;
};

export function testVault() {
  let vaultId = "";
  const devices: Device[] = [];
  const records: Wire[] = [];

  return async function handle(context: BrowserContext) {
    await context.route(
      (url) =>
        url.pathname.startsWith("/api/cofres") ||
        url.pathname.startsWith("/api/sincronizacao"),
      async (route) => {
        const request = route.request();
        const url = new URL(request.url());
        const body = request.postDataJSON() as {
          vaultId?: string;
          device?: Device;
          records?: Wire[];
        } | null;
        if (url.pathname === "/api/cofres" && body?.device && body.vaultId) {
          vaultId = body.vaultId;
          devices.push(body.device);
          await route.fulfill({
            status: 201,
            json: { vaultId, created: true, deletedAt: null },
          });
          return;
        }

        expect(url.searchParams.get("cofreId")).toBe(vaultId);
        expect(request.headers().authorization).toMatch(/^Bearer [\w-]{43}$/);

        switch (url.pathname) {
          case "/api/cofres/meu":
            await route.fulfill({
              json: { vaultId, devices, lastSyncAt: null, deletedAt: null },
            });
            break;
          case "/api/cofres/aparelhos":
            expect(body?.vaultId).toBe(vaultId);
            if (body?.device) {
              devices.push(body.device);
            }
            await route.fulfill({ json: { device: body?.device } });
            break;
          case "/api/sincronizacao/enviar": {
            expect(request.postData()).not.toContain("Anotação cifrada");
            expect(body?.records?.[0]?.ciphertext).toMatch(/^[\w-]+$/);
            records.push(...(body?.records ?? []));
            const applied = records.map(({ collection, recordId, version }) => ({
              collection,
              recordId,
              version,
            }));
            await route.fulfill({
              json: { vaultId, applied, unchanged: [], conflicts: [] },
            });
            break;
          }
          default:
            await route.fulfill({
              json: { vaultId, nextCursor: null, hasMore: false, records },
            });
        }
      },
    );
  };
}
