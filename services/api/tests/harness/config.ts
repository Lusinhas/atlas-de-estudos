export const config = String.raw`
using Workerd = import "/workerd/workerd.capnp";
const tests :Workerd.Config = (
  services = [
    (name = "worker", worker = (
      compatibilityDate = "2026-11-27",
      modules = [(name = "main.js", esModule = embed "main.js")],
      bindings = [
        (name = "DB", wrapped = (
          moduleName = "cloudflare-internal:d1-api",
          innerBindings = [(name = "fetcher", service = (
            name = "d1", props = (json = "{\"database\":\"atlas\"}")
          ))]
        )),
        (name = "R2", r2Bucket = (
          name = "r2", props = (json = "{\"bucket\":\"media\"}")
        ))
      ]
    )),
    (name = "d1", worker = (
      compatibilityDate = "2026-11-27",
      modules = [(name = "d1.js", bundled = "/workerd/d1.js")],
      durableObjectNamespaces = [(
        className = "D1Database", uniqueKey = "atlas", enableSql = true
      )],
      durableObjectStorage = (localDisk = "disk"),
      bindings = [(name = "DATABASE", durableObjectNamespace = (
        className = "D1Database"
      ))]
    )),
    (name = "r2", worker = (
      compatibilityDate = "2026-11-27",
      modules = [(name = "r2.js", bundled = "/workerd/r2.js")],
      bindings = [(name = "BLOBS", service = "blobs")]
    )),
    (name = "blobs", bucket = (localDisk = "disk", path = "assets")),
    (name = "disk", disk = (path = "state", writable = true))
  ]
);
`;
