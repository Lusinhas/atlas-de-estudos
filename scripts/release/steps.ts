export function releaseSteps(dryRun: boolean, hasDatabaseId: boolean): string[][] {
  const flags = dryRun ? ["--dry-run"] : [];
  const provision = !dryRun && !hasDatabaseId ? [["scripts/release/database.ts"]] : [];
  const migrations = dryRun ? [] : [["db:d1:migrate:remote", "--force"]];

  return [
    ["install:all"],
    ["build"],
    ...provision,
    ...migrations,
    ["deploy:api", ...flags],
    ["--cwd", "services/web", "deploy:built", ...flags],
  ];
}
