using Workerd = import "/workerd/workerd.capnp";

const tests :Workerd.Config = (
  services = [
    (name = "test", worker = (
      compatibilityDate = "2026-11-27",
      modules = [(name = "worker.js", esModule = embed "worker.js")],
      bindings = [(name = "R2", r2Bucket = (
        name = "r2", props = (json = "{\"bucket\":\"catalog\"}")
      ))]
    )),
    (name = "r2", worker = (
      compatibilityDate = "2026-11-27",
      modules = [(name = "r2.js", bundled = "/workerd/r2.js")],
      bindings = [(name = "BLOBS", service = "blobs")]
    )),
    (name = "blobs", bucket = (localDisk = "disk", path = "r2")),
    (name = "disk", disk = (path = "state", writable = true))
  ]
);
