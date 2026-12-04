export function releaseSteps(dryRun: boolean): string[][] {
  const flags = dryRun ? ["--dry-run"] : [];
  const data = dryRun
    ? []
    : [
        ["db:d1:migrate:remote", "--force"],
        ["db:d1:study:remote"],
        ["db:d1:editions:remote"],
      ];

  return [
    ["install:all"],
    ["build"],
    ["deploy:api", ...flags],
    ...data,
    ["--cwd", "services/web", "deploy:built", ...flags],
  ];
}
