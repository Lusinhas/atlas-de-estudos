(name = "DB", wrapped = (
  moduleName = "cloudflare-internal:d1-api",
  innerBindings = [(name = "fetcher", service = (
    name = "db", props = (json = "{\"database\":\"study\"}")
  ))]
))
