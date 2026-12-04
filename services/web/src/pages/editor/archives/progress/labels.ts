const names: Record<string, string> = {
  institutions: "Instituições",
  subjects: "Disciplinas",
  assets: "Arquivos",
  exams: "Provas",
  lessons: "Aulas",
  essays: "Redações",
  questions: "Questões",
  courses: "Cursos",
  modules: "Unidades",
  course_lessons: "Vínculos entre cursos e aulas",
  lesson_studies: "Materiais de estudo",
  course_study_orders: "Sequências de estudo",
  essay_models: "Modelos de redação",
  essay_repertoires: "Repertórios de redação",
  training_tracks: "Treinos",
  training_stages: "Etapas de treino",
  training_items: "Atividades dos treinos",
};

const amount = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

export function volumeLabel(section: string) {
  return names[section] ?? section;
}

export function sizeLabel(bytes: number) {
  const units = ["B", "KiB", "MiB", "GiB"];
  const scale = Math.min(
    bytes > 0 ? Math.floor(Math.log2(bytes) / 10) : 0,
    units.length - 1,
  );

  return `${amount.format(bytes / 1024 ** scale)} ${units[scale]}`;
}
