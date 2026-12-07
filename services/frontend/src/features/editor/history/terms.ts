export const verbs: Record<string, string> = {
  login: "Entrada",
  logout: "Saída",
  create: "Criação",
  update: "Atualização",
  delete: "Exclusão",
  hints: "Edição de pistas",
  upload: "Envio de arquivo",
  import: "Importação",
  change_password: "Troca de senha",
};

export const tones: Record<string, string> = {
  create: "success",
  upload: "success",
  import: "success",
  delete: "danger",
  change_password: "warning",
};

export const resources: Record<string, string> = {
  session: "Sessão",
  lessons: "Aula",
  questions: "Questão",
  exams: "Prova",
  essays: "Redação",
  institutions: "Instituição",
  assets: "Arquivo",
  admin_users: "Equipe",
  student_users: "Conta",
  student_settings: "Configurações",
  archive: "Acervo",
};

export function searchHistory(text: string) {
  const normalized = (value: string) =>
    value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("pt-BR");
  const term = normalized(text.trim());
  const match = Object.entries({ ...verbs, ...resources }).find(
    ([, label]) => normalized(label) === term,
  );

  return match?.[0] ?? text;
}
