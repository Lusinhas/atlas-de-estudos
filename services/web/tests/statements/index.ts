import type { ContentBlock } from "@atlas/core";

export const jump: ContentBlock[] = [
  {
    type: "paragraph",
    text: "O famoso salto duplo twist carpado de Daiane dos Santos foi analisado durante um dia de treinamento no Centro Olímpico em Curitiba, através de sensores e filmagens que permitiram reproduzir a trajetória do centro de gravidade de Daiane na direção vertical (em metros), assim como o tempo de duração do salto.",
    role: "body",
  },
  {
    type: "figure",
    asset: {
      key: "media/521974746f96c3bd2b4a340e.webp",
      alt: "Deslocamento vertical do centro de gravidade de Daiane em função do tempo.",
    },
    layout: "wide",
  },
  {
    type: "paragraph",
    text: "De acordo com o gráfico ao lado, determine:",
    role: "body",
  },
  {
    type: "paragraph",
    text: "a) A altura máxima atingida pelo centro de gravidade de Daiane.",
    role: "body",
  },
  {
    type: "paragraph",
    text: "b) A velocidade média horizontal do salto, sabendo-se que a distância percorrida nessa direção é de 1,3 m.",
    role: "body",
  },
  {
    type: "paragraph",
    text: "c) A velocidade vertical de saída do solo.",
    role: "body",
  },
  {
    type: "figure",
    asset: {
      key: "media/846b975ab874ddc739263d6c.webp",
      alt: "O tempo vai de 0 a 1,1 segundo em intervalos de 0,1 s. O deslocamento vertical vai de 0 a 2 metros em intervalos de 0,2 m. A curva começa na origem, atinge o ponto mais alto entre as linhas de 1,4 e 1,6 m, entre 0,5 e 0,6 s, e retorna ao nível inicial por volta de 1,1 s.",
      caption:
        "Deslocamento vertical do centro de gravidade em função do tempo · Unicamp 2005",
    },
    layout: "wide",
  },
];

export const context: ContentBlock[] = [
  {
    type: "paragraph",
    text: "ATENÇÃO: Escreva a resolução COMPLETA de cada questão no espaço a ela reservado. Não basta escrever apenas o resultado final: é necessário mostrar os cálculos ou o raciocínio utilizado.",
    role: "body",
  },
  {
    type: "paragraph",
    text: "Utilize g = 10 m/s[sup]2[/sup] e π = 3 sempre que necessário na resolução das questões.",
    role: "body",
  },
];
