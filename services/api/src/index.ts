import { admin } from "./admin";
import { reconcileMedia } from "./admin/objects";
import { archive } from "./archive";
import { assess } from "./archive/assessment";
import { download } from "./media";
import {
  type Context,
  type Environment,
  Failure,
  hasControl,
  invalid,
  json,
  missing,
} from "./runtime";
import { health } from "./runtime/platform";
import { vault } from "./vault";

export async function fetchRequest(request: Request, env: Environment) {
  const url = new URL(request.url);
  const id = crypto.randomUUID();
  let result: Response;

  try {
    if (!url.pathname.startsWith("/api/")) {
      missing();
    }

    const path = url.pathname.slice(5).split("/").map(decodeURIComponent);

    if (
      path.some(
        (part) => !part || part.length > 512 || /[\\/]/.test(part) || hasControl(part),
      )
    ) {
      invalid("Endereço inválido.");
    }

    result = await route({ path, request, env, query: url.searchParams });
  } catch (error) {
    result = failure(error, id);
  }

  result.headers.set("x-request-id", id);
  result.headers.set("x-content-type-options", "nosniff");

  if (!result.headers.has("cache-control")) {
    result.headers.set("cache-control", "no-store");
  }

  return result;
}

async function route(ctx: Context) {
  const [area] = ctx.path;

  if (area === "admin") {
    return admin(ctx);
  }

  if (area === "afericoes") {
    return assess(ctx);
  }

  if (area === "acervo") {
    return download(ctx);
  }

  if (area === "cofres" || area === "sincronizacao") {
    return vault(ctx);
  }

  if (area === "saude" && ctx.path.length === 1 && ctx.request.method === "GET") {
    return health(ctx.env);
  }

  return archive(ctx);
}

function failure(cause: unknown, id: string) {
  let problem = new Failure(500, "INTERNAL", "Não foi possível concluir a operação.");

  if (cause instanceof Failure) {
    problem = cause;
  } else if (cause instanceof Error && /UNIQUE constraint failed/.test(cause.message)) {
    problem = new Failure(409, "CONFLICT", "Já existe um registro com estes dados.");
  } else if (
    cause instanceof Error &&
    /NOT NULL constraint failed: [a-z_]+\.id/.test(cause.message)
  ) {
    problem = new Failure(400, "INVALID_INPUT", "Referência de conteúdo inexistente.");
  } else if (cause instanceof URIError) {
    problem = new Failure(400, "INVALID_INPUT", "Endereço inválido.");
  }

  return json(
    { error: { code: problem.code, message: problem.message, requestId: id } },
    problem.status,
  );
}

export default {
  fetch: fetchRequest,
  async scheduled(_controller: ScheduledController, env: Environment) {
    await reconcileMedia(env);
  },
} satisfies ExportedHandler<Environment>;
