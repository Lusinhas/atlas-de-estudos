import { alerts } from "./alerts";
import { plan } from "./bootstrap";
import { runLocal } from "./local";
import { compareSources } from "./origin";
import { release } from "./release";
import { verify } from "./verify";

const [action = "help", ...args] = Bun.argv.slice(2);

switch (action) {
  case "admin-plan":
    await plan();
    break;
  case "alerts":
  case "alerts-plan":
    await alerts(action);
    break;
  case "serve":
  case "admin":
  case "migrate":
    await runLocal(action, args);
    break;
  case "plan":
  case "deploy":
  case "migrate-remote":
    await release(action);
    break;
  case "verify":
    await verify(args[0]);
    break;
  case "origin":
    await compareSources(args);
    break;
  default:
    throw new Error("Use make help na raiz do Atlas para consultar os comandos.");
}
