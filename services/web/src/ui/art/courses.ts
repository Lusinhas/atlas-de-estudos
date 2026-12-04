const courses = new Set([
  "lingua-portuguesa",
  "literatura",
  "ingles",
  "espanhol",
  "arte",
  "educacao-fisica",
  "redacao",
  "historia",
  "geografia",
  "filosofia",
  "sociologia",
  "biologia",
  "quimica",
  "fisica",
  "matematica",
  "estrategias-de-prova",
]);

export function courseCover(slug: string) {
  if (!courses.has(slug)) {
    return;
  }

  return { url: `/art/courses/${slug}.webp`, width: 512, height: 512 };
}
