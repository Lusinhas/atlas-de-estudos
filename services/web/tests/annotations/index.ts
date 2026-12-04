import type { ContentBlock } from "@atlas/core";

export const sonnet: ContentBlock[] = [
  {
    type: "heading",
    level: 3,
    text: "Para responder às questões de [b]01[/b] a [b]05[/b], leia o soneto “XLVII” do poeta Cláudio Manuel da Costa (1729-1789).",
  },
  {
    type: "quote",
    text: "Que inflexível se mostra, que constante\nSe vê este penhasco! já ferido\nDo proceloso[sup]1[/sup] vento, e já batido\nDo mar, que nele quebra a cada instante!",
  },
  {
    type: "quote",
    text: "Não vi, nem hei de ver mais semelhante\nRetrato dessa ingrata, a que o gemido\nJamais pode fazer que, enternecido,\nSeu peito atenda às queixas de um amante.",
  },
  {
    type: "quote",
    text: "Tal és, ingrata Nise; a rebeldia\nQue vês nesse penhasco, essa dureza,\nHá de ceder aos golpes algum dia:",
  },
  {
    type: "quote",
    text: "Mas que diversa é tua natureza!\nDos contínuos excessos da porfia[sup]2[/sup],\nRecobras novo estímulo à fereza[sup]3[/sup].",
  },
  {
    type: "source",
    text: "(Domício Proença Filho (org.). [i]A poesia dos inconfidentes[/i], 2002.)",
  },
  {
    type: "paragraph",
    text: "¹ proceloso: tempestuoso.",
    role: "note",
  },
  {
    type: "paragraph",
    text: "² porfia: obstinação.",
    role: "note",
  },
  {
    type: "paragraph",
    text: "³ fereza: dureza.",
    role: "note",
  },
];
