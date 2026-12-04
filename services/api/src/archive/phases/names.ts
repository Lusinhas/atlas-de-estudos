export const single = [
  "etapa única",
  "fase única",
  "prova única",
  "exame único",
  "etapa unica",
  "fase unica",
  "prova unica",
  "exame unico",
]
  .map((name) => `'${name}'`)
  .join(",");

export const modes = [
  "regular",
  "inverno",
  "verão",
  "vestibular indígena",
  "meio de ano",
  "aplicação regular",
  "aplicação digital",
  "reaplicação",
  "ppl",
  "vagas remanescentes",
  "vagas olímpicas",
  "vagas olimpicas",
  "azul",
  "amarelo",
  "amarela",
  "branco",
  "branca",
  "cinza",
  "verde",
  "rosa",
  "roxo",
  "roxa",
]
  .map((name) => `'${name}'`)
  .join(",");

export const standard = [
  "1ª fase",
  "2ª fase",
  "1º dia",
  "2º dia",
  "Competências específicas",
  "Habilidades específicas",
  "Exame discursivo",
  "Exame intelectual",
  "Exame de escolaridade",
  "Prova complementar",
  "Provas escritas",
]
  .map((label) => `'${label}'`)
  .join(",");
