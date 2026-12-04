using Workerd = import "/workerd/workerd.capnp";
const config :Workerd.Config = (
  services = [
    (name = "atlas", worker = (
      compatibilityDate = "2026-11-27",
      compatibilityFlags = ["nodejs_compat"],
      modules = [(name = "worker.js", esModule = embed "worker.js")],
      bindings = [
        (name = "MIGRATIONS", json = embed "migrations.json"),
        (name = "ADMIN", text = embed "account.sql"),
        (name = "DB", wrapped = (
          moduleName = "cloudflare-internal:d1-api",
          innerBindings = [(name = "fetcher", service = (
            name = "storage", props = (json = "{\"database\": \"atlas\"}")
          ))]
        ))
      ]
    )),
    (name = "storage", worker = (
      compatibilityDate = "2026-11-27",
      modules = [(name = "d1.js", bundled = "/workerd/d1.js")],
      durableObjectNamespaces = [
        (className = "D1Database", uniqueKey = "atlas-test", enableSql = true)
      ],
      durableObjectStorage = (localDisk = "disk"),
      bindings = [(name = "DATABASE", durableObjectNamespace = "D1Database")]
    )),
    (name = "disk", disk = (path = "state", writable = true))
  ]
);
