import assert from "node:assert/strict";

import { origin } from "../../index";
import { Document, type Service } from "./document";

const lesson = "/aulas/territorio/escala";
const exam = "/provas/unesp/2027?caderno=7f48cc6f-47ba-532b-a923-064838c14295";
const question = "/questoes/14028d21-9d06-45ae-8711-70e37034b9c5";
const prompt = "/redacoes/211523d0-8587-47fc-ab9a-d312d4f69a0b";
const model = "/redacoes/modelos/atlas-afetivo";
const track = "/treinos/cartografia";

const pages: [string, RegExp, string | RegExp][] = [
  ["/aulas", /Biblioteca de aulas/, "/aulas/territorio"],
  ["/aulas?area=humanas", /Biblioteca de aulas/, "/aulas/territorio"],
  ["/aulas?busca=escala", /Biblioteca de aulas/, lesson],
  ["/aulas/territorio", /Território/, lesson],
  ["/aulas/territorio", /Território/, "/treinos/territorio?etapa=ler-um-mapa"],
  [lesson, /Escala dos mapas/, /A régua mede a distância no mapa/],
  [lesson, /Escala dos mapas/, /Metade da régua está marcada.*Duas de quatro marcas/s],
  [`${lesson}?modo=exemplos`, /Escala dos mapas/, /Cada centímetro representa/],
  [`${lesson}?modo=exemplos`, /Escala dos mapas/, /Uma trilha ocupa cinco marcas/],
  [`${lesson}?modo=exercicios`, /Escala dos mapas/, /Quanto valem dois centímetros/],
  [`${lesson}?modo=rapida`, /Escala dos mapas/, /Aula rápida/],
  ["/questoes", /questões/i, question],
  [question, /Questão 1/, /Qual medida expressa distância/],
  ["/provas", /Arquivo de provas/, exam],
  [exam, /Prova de cartografia/, question],
  ["/redacoes", /Oficina de redação/, prompt],
  [prompt, /Mapas da memória/, /Quem desenha os mapas da memória/],
  ["/redacoes/modelos", /Modelos de redação/, model],
  [model, /Atlas afetivo/, /A praça guarda histórias da cidade/],
  ["/redacoes/repertorios", /Repertórios de redação/, /Leitura urbana/],
  ["/", /Seu mundo.*de estudos/, "https://www.flaticon.com/authors/stickers"],
  ["/treinos", /Treinos guiados/, track],
  [track, /Treino de cartografia/, lesson],
  ["/treinos", /Treinos guiados/, "/treinos/estrategias"],
  [
    "/treinos/estrategias",
    /Estratégias de prova/,
    "/treinos/estrategias/ler-o-comando",
  ],
  [
    "/treinos/estrategias/ler-o-comando",
    /Ler o comando/,
    /Identifique o que a banca pede/,
  ],
  ["/busca?busca=escala", /Busca no acervo/, lesson],
  ["/busca?busca=unesp+2027", /Busca no acervo/, question],
  ["/questoes?busca=2027+UNESP", /questões/i, question],
  ["/caderno", /Meu caderno/, "/sincronizar"],
  ["/sincronizar", /Sincronizar aparelhos/, /Conectar com a frase/],
  ["/admin", /Acesso da equipe/, /senha/i],
];

export async function screens(site: Service) {
  for (const [path, heading, content] of pages) {
    const page = await Document.open(site, path);
    assert.match(page.heading, heading, path + " → " + page.heading);

    if (path.endsWith("?modo=rapida")) {
      assert.ok(page.links.includes(`${lesson}?modo=exercicios#verificacao`));
      assert.doesNotMatch(page.body, /A régua mede a distância no mapa/);
    }

    if (path === prompt) {
      assert.equal(page.sheets.length, 3);
      assert.match(page.sheets[0] ?? "", /Texto I.*O mapa do bairro.*Caderno/s);
      assert.ok(
        page.supports.some((text) =>
          /A praça em duas épocas.*Os mapas mostram.*Arquivo municipal/s.test(text),
        ),
        "O título do mapa, sua apresentação e a fonte devem estar na mesma figura.",
      );
      assert.match(page.sheets[2] ?? "", /escreva sobre o tema:.*Quem desenha/s);
    }

    if (typeof content === "string") {
      assert.ok(page.links.includes(content), path + " → " + content);
    } else {
      assert.match(page.body, content, path);
    }
  }

  const missing = await Document.open(site, "/aulas/territorio/ausente", 404);
  assert.match(missing.body, /encontrad/i);

  const legacy = await site.fetch(origin + "/redacoes/memoria?origem=treino", {
    redirect: "manual",
  });
  assert.equal(legacy.status, 308);
  const target = new URL(legacy.headers.get("Location") ?? "", origin);
  assert.equal(target.pathname + target.search, prompt + "?origem=treino");
  await legacy.body?.cancel();
}
