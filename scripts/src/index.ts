export {};

const [action = "help", ...args] = Bun.argv.slice(2);

switch (action) {
  case "admin-plan": {
    const { plan } = await import("./bootstrap");
    await plan();
    break;
  }
  case "alerts":
  case "alerts-plan": {
    const { alerts } = await import("./alerts");
    await alerts(action);
    break;
  }
  case "serve":
  case "admin":
  case "migrate": {
    const { runLocal } = await import("./local");
    await runLocal(action, args);
    break;
  }
  case "plan":
  case "deploy":
  case "migrate-remote": {
    const { release } = await import("./release");
    await release(action);
    break;
  }
  case "verify": {
    const { verify } = await import("./verify");
    await verify(args[0]);
    break;
  }
  case "origin": {
    const { compareSources } = await import("./origin");
    await compareSources(args);
    break;
  }
  default:
    throw new Error("Use make help na raiz do Atlas para consultar os comandos.");
}
