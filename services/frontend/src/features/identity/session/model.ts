export type Factor = "passkey" | "totp";

export const roles = { student: "Estudante", editor: "Editor", admin: "Administrador" };
export type StudentRole = keyof typeof roles;

export interface StudentSession {
  role?: StudentRole;
  authenticated: boolean;
  accessRequired: boolean;
  registrationOpen: boolean;
  emailVerificationRequired: boolean;
  passwordRecoveryAvailable: boolean;
  pendingMfa: boolean;
  methods: Factor[];
  id?: string;
  email?: string;
  username?: string | null;
}

export function session(value: unknown): StudentSession {
  const row = value as Partial<StudentSession> | null;
  const flags = [
    row?.authenticated,
    row?.accessRequired,
    row?.registrationOpen,
    row?.emailVerificationRequired,
    row?.pendingMfa,
  ];

  if (
    !row ||
    flags.some((flag) => typeof flag !== "boolean") ||
    (row.passwordRecoveryAvailable !== undefined &&
      typeof row.passwordRecoveryAvailable !== "boolean") ||
    (row.username != null && typeof row.username !== "string") ||
    !Array.isArray(row.methods) ||
    row.methods.some((method) => method !== "passkey" && method !== "totp") ||
    (row.authenticated &&
      (typeof row.id !== "string" ||
        !row.id ||
        !row.role ||
        !Object.hasOwn(roles, row.role)))
  ) {
    throw new TypeError("Não foi possível confirmar a sessão de estudante.");
  }

  return {
    ...row,
    passwordRecoveryAvailable: row.passwordRecoveryAvailable === true,
  } as StudentSession;
}
