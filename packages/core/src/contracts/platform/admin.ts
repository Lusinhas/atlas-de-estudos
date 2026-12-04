import { z } from "zod";
import { assetDtoSchema } from "../catalog";
import { id, instant, metadata, nullableText, number, pageOf, text } from "../fields";

export const adminPrincipalDtoSchema = z.object({ id, username: text });
export const adminMeResponseDtoSchema = z.object({
  expiresAt: instant,
  admin: adminPrincipalDtoSchema,
});
export const adminLoginResponseDtoSchema = adminMeResponseDtoSchema.extend({
  csrfToken: text,
});
export const adminLogoutResponseDtoSchema = z.object({ loggedOut: z.literal(true) });

export const adminAuditEntryDtoSchema = z.object({
  id,
  adminId: id.nullable(),
  createdAt: instant,
  resourceType: text,
  resourceLabel: text.optional(),
  resourceId: nullableText,
  action: text,
  actionLabel: text.optional(),
  metadata,
});
export const adminAuditListDtoSchema = pageOf(adminAuditEntryDtoSchema);

export const adminAssetDtoSchema = assetDtoSchema.extend({ sourcePath: nullableText });
export const adminDeleteResponseDtoSchema = z.object({ id, deleted: z.literal(true) });

const counts = z.record(text, number);
export const adminImportReportDtoSchema = z.object({
  report: z.object({
    source: text,
    files: number,
    warnings: text.array(),
    created: counts,
    updated: counts,
  }),
});

export type AdminPrincipalDto = z.infer<typeof adminPrincipalDtoSchema>;
export type AdminMeResponseDto = z.infer<typeof adminMeResponseDtoSchema>;
export type AdminLoginResponseDto = z.infer<typeof adminLoginResponseDtoSchema>;
export type AdminLogoutResponseDto = z.infer<typeof adminLogoutResponseDtoSchema>;
export type AdminAuditEntryDto = z.infer<typeof adminAuditEntryDtoSchema>;
export type AdminAuditListDto = z.infer<typeof adminAuditListDtoSchema>;
export type AdminAssetDto = z.infer<typeof adminAssetDtoSchema>;
export type AdminDeleteResponseDto = z.infer<typeof adminDeleteResponseDtoSchema>;
export type AdminImportReportDto = z.infer<typeof adminImportReportDtoSchema>;
