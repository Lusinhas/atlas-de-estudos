import { page, type Row, unpack } from "../../runtime";
import { auditAliases, auditText } from "./aliases";
import { actions, resources } from "./labels";
import { searchFilter } from "./search";

type AuditRow = Row & { action: string; resourceType: string };

export async function auditEntries(db: D1Database, query: URLSearchParams) {
  const filter = searchFilter(
    query,
    ["id", "resource_id", "admin_id"],
    auditText,
    auditAliases,
  );
  const report = await page<AuditRow>(db, query, {
    fields: `id,admin_id AS adminId,action,resource_type AS resourceType,
      resource_id AS resourceId,metadata,created_at AS createdAt`,
    from: "admin_audit_log",
    filter,
    order: "created_at DESC,id",
  });

  return {
    ...report,
    items: report.items.map((row) => ({
      ...unpack(row, ["metadata"]),
      actionLabel: actions.display(row.action),
      resourceLabel: resources.display(row.resourceType),
    })),
  };
}
