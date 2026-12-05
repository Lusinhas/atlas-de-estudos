using Workerd = import "/workerd/workerd.capnp";

const config :Workerd.Config = (
  services = [
    (name = "test", worker = (
      compatibilityDate = "2026-11-27",
      modules = [(name = "driver.js", esModule = embed "driver.js")],
      bindings = [
        (name = "API", service = "api"),
        (name = "SITE", service = "gateway"),
        (name = "QUERIES", json = embed "queries.json"),
        __DATABASE__,
        __BUCKET__
      ]
    )),
    (name = "gateway", worker = (
      compatibilityDate = "2026-11-27",
      modules = [(name = "assets.js", esModule = embed "assets.js")],
      bindings = [
        (name = "SITE", service = "site"),
        (name = "FILES", service = "files")
      ]
    )),
    (name = "site", worker = (
      compatibilityDate = "2026-11-27",
      modules = [__MODULES__],
      bindings = [(name = "API", service = "api")]
    )),
    (name = "api", worker = (
      compatibilityDate = "2026-11-27",
      modules = [(name = "api.js", esModule = embed "api.js")],
      bindings = [
        __DATABASE__,
        (name = "WEB_ORIGIN", text = __ORIGIN__),
        __BUCKET__
      ]
    )),
    (name = "db", worker = (
      compatibilityDate = "2026-11-27",
      modules = [(name = "d1.js", bundled = "/workerd/d1.js")],
      durableObjectNamespaces = [(
        className = "D1Database", uniqueKey = "system", enableSql = true
      )],
      bindings = [(
        name = "DATABASE", durableObjectNamespace = (className = "D1Database")
      )],
      durableObjectStorage = (localDisk = "state")
    )),
    (name = "storage", worker = (
      compatibilityDate = "2026-11-27",
      modules = [(name = "r2.js", bundled = "/workerd/r2.js")],
      bindings = [(name = "BLOBS", service = "blobs")]
    )),
    (name = "blobs", bucket = (localDisk = "state", path = "r2")),
    (name = "state", disk = (path = "state", writable = true)),
    (name = "files", disk = (path = "client"))
  ],
  sockets = [__SOCKET__]
);
