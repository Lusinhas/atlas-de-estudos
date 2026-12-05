export function monitoring(value = Bun.env.ATLAS_MONITORING) {
  const enabled = value === "1";

  return {
    flag: enabled ? "1" : "0",
    observability: {
      enabled,
      redact_query_string: true,
      issues: { enabled: false },
      logs: { enabled, invocation_logs: false, persist: enabled },
      traces: { enabled: false },
    },
  };
}
