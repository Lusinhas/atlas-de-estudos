export function releaseSteps(dryRun: boolean): string[][] {
  const flags = dryRun ? ["--dry-run"] : [];
  const migrations = dryRun ? [] : [["db:d1:migrate:remote", "--force"]];

  return [
    ["install:all"],
    ["build"],
    ["deploy:api", ...flags],
    ...migrations,
    ["--cwd", "services/web", "deploy:built", ...flags],
  ];
}
