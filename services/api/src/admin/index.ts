import { type Context, json, missing } from "../runtime";
import { editAssessment } from "./assessment";
import { editor, resource } from "./editor";
import { institutionDirectory } from "./institutions";
import { auditEntries } from "./lookup";
import { media } from "./media";
import { login, logout, principal, renew, rotate } from "./session";
import { download, exporting, importing, plan } from "./transfer";

export async function admin(ctx: Context) {
  const [, action, id] = ctx.path;
  const method = ctx.request.method;

  if (ctx.path.length > 3) {
    missing();
  }

  if (action === "login" && !id && method === "POST") {
    return login(ctx);
  }

  const user = await principal(ctx);

  if (action === "institutions" && !id) {
    return institutionDirectory(ctx, user.id);
  }

  if (action === "assessments" && id) {
    return editAssessment(ctx, user.id, id);
  }

  if (resource(action)) {
    return editor(ctx, user.id, action);
  }

  if (action === "assets") {
    return media(ctx, user.id);
  }

  if (action === "session" && id === "rotate" && method === "POST") {
    return renew(ctx, user);
  }

  if (action === "export" && method === "GET") {
    if (id === "plan") {
      return json(await plan(ctx.env.DB, ctx.query), 200, {
        "cache-control": "private, no-store",
      });
    }

    if (id === "part") {
      return download(ctx);
    }
  }

  if (id) {
    missing();
  }

  if (action === "me" && method === "GET") {
    return json({
      admin: { id: user.id, username: user.username },
      expiresAt: user.expiresAt,
    });
  }

  if (action === "logout" && method === "POST") {
    return logout(ctx, user);
  }

  if (action === "password" && method === "POST") {
    return rotate(ctx, user);
  }

  if (action === "import" && method === "POST") {
    return importing(ctx, user.id);
  }

  if (action === "export" && method === "GET") {
    return exporting(ctx);
  }

  if (action === "audit" && method === "GET") {
    return json(await auditEntries(ctx.env.DB, ctx.query));
  }

  return missing();
}
