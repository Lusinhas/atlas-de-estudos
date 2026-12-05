import { expect, test } from "bun:test";
import type { AssetDto, ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";

import { Question as OfflineQuestion } from "../../src/offline/questions/question";
import { GradeReport } from "../../src/pages/practice/evaluation";
import { grade, guideFor } from "../../src/pages/practice/grading";
import { question } from "../bank";
import { choices } from "./index";

test("the report gives the actual submitted letter and animates only a fresh submission", () => {
  const guide = guideFor({ choices, answer: "E", metadata: {} });
  const verdict = grade(guide, "B");

  const fresh = renderToStaticMarkup(<GradeReport verdict={verdict} reveal />);
  const restored = renderToStaticMarkup(
    <GradeReport verdict={verdict} reveal={false} />,
  );

  expect(fresh).toContain("Resposta incorreta");
  expect(fresh).toContain("Você marcou B.");
  expect(fresh).toContain('<b class="keyLetter">E</b>');
  expect(fresh).toContain('data-reveal="true"');
  expect(restored).toContain("Você marcou B.");
  expect(restored).not.toContain("data-reveal");
});

test("both readers identify the contested reference as published, without a score", () => {
  const metadata = { transcription: { status: "verified", keyDisputed: true } };
  const item = { ...question, choices, answer: "B", metadata };
  const verdict = grade(guideFor(item), "B");
  const response = renderToStaticMarkup(<GradeReport verdict={verdict} reveal />);
  const offline = renderToStaticMarkup(
    <OfflineQuestion lesson="leitura" item={item} />,
  );

  expect(response).toContain('data-outcome="recorded"');
  expect(response).toContain("Gabarito contestado");
  expect(response).toContain("Alternativa publicada");
  expect(offline).toContain('data-condition="disputed"');
  expect(offline).toContain("Gabarito contestado");
  expect(offline).toContain('<b class="keyLetter">B</b>');
});

test("uma figura da alternativa offline aparece uma vez com endereço local", () => {
  const asset: AssetDto = {
    id: "figura-opcao",
    key: "media/opcao.webp",
    url: "/api/acervo/midia/opcao.webp",
    mime: "image/webp",
    bytes: 8,
    alt: "Gráfico da alternativa",
    width: 400,
    height: 300,
    blurhash: null,
    caption: null,
    credit: null,
  };
  const figure: ContentBlock = {
    type: "figure",
    layout: "inline",
    asset: { key: asset.key, alt: asset.alt },
  };

  const nested: ContentBlock = {
    type: "subitems",
    items: [{ label: "I", blocks: [figure] }],
  };

  for (const content of [[], [figure], [nested]]) {
    const option = { id: "option-A", letter: "A", position: 0, content, asset };
    const item = { ...question, choices: [option] };
    const offline = renderToStaticMarkup(
      <OfflineQuestion lesson="leitura" item={item} />,
    );

    expect(offline.match(/<img\b[^>]*alt="Gráfico da alternativa"/g)).toHaveLength(1);
    expect(offline).toContain("/caderno/sem-rede/figura/leitura/figura-opcao");
    expect(offline).not.toContain(asset.url);
  }
});
