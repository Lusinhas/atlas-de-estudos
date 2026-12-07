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
  areas: "Categoria",
  courses: "Disciplina",
  modules: "Etapa",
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

let date: Intl.DateTimeFormat | undefined;

export function moment(stamp: string) {
  const plain = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(?:\.\d+)?$/u.test(stamp);

  return new Date(plain ? `${stamp.replace(" ", "T")}Z` : stamp);
}

export function formatDate(time: Date) {
  date ??= new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  });

  return date.format(time);
}

export function searchHistory(text: string) {
  const normalized = (value: string) =>
    value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("pt-BR");
  const term = normalized(text.trim());
  const match = Object.entries({ ...verbs, ...resources }).find(
    ([, label]) => normalized(label) === term,
  );

  return match?.[0] ?? text;
}
