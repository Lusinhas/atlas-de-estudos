export class AuditLabels {
  readonly entries: { code: string; terms: string }[];
  private readonly labels: Map<string, string>;

  constructor(names: Record<string, string>) {
    this.labels = new Map(Object.entries(names));
    this.entries = [...this.labels].map(([code, label]) => ({
      code,
      terms: fold(`${code} ${label}`),
    }));
  }

  display(code: string) {
    const words = code.replace(/[_-]+/gu, " ").trim();

    return this.labels.get(code) ?? words.charAt(0).toUpperCase() + words.slice(1);
  }
}

export const actions = new AuditLabels({
  create: "Criação",
  delete: "Exclusão",
  import: "Importação",
  login: "Entrada",
  login_failed: "Falha de acesso",
  logout: "Saída",
  password: "Alteração de senha",
  update: "Edição",
});

export const resources = new AuditLabels({
  assessment: "Verificação",
  assets: "Arquivo",
  essays: "Redação",
  exams: "Prova",
  institutions: "Instituição",
  lessons: "Aula",
  package: "Pacote de acervo",
  questions: "Questão",
  session: "Sessão",
});

export function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase();
}
