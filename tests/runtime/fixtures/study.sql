INSERT INTO lesson_studies (source_key, document)
VALUES (
  'escala',
  '{
    "assessment": [{"prompt": "No mapa, uma marca representa 1 m. Qual distância corresponde a quatro marcas?", "choices": ["2 m", "4 m", "8 m"], "answer": "B", "explanation": "Quatro marcas de um metro correspondem a quatro metros."}, {"prompt": "Uma trilha de 12 m ocupa três intervalos iguais na escala gráfica. Quantos metros representa um intervalo?", "choices": ["3 m", "12 m", "4 m por intervalo"], "answer": "C", "explanation": "Divida os doze metros pelos três intervalos da escala."}, {"prompt": "Cada centímetro do desenho representa 100 m no terreno. Qual distância real corresponde a 2,5 cm?", "choices": ["250 m", "25 m", "2.500 m"], "answer": "A", "explanation": "A relação da escala dá 2,5 × 100 = 250 metros."}],
    "examples": [
      {
        "sourceId": "distancia", "support": "Trecho de um mapa escolar.",
        "credit": "Oficina de cartografia", "prompt": "Qual a extensão da ponte?",
        "method": "Compare com a régua.", "steps": ["Conte duas marcas."],
        "answer": "A ponte mede dois metros."
      },
      {
        "sourceId": "legenda", "support": "Trecho de um mapa escolar.",
        "credit": "Oficina de cartografia", "prompt": "Qual a extensão da trilha?",
        "method": "Procure a escala.", "steps": ["Conte três marcas."],
        "answer": "A trilha mede três metros."
      }
    ],
    "guided": {
      "title": "Medidas em duas cartas", "invite": "Escolha uma etapa.",
      "definition": "Uma marca corresponde a um metro.", "refs": [],
      "steps": [
        {"label":"Ler a régua","rows":[["Escala","Um metro por marca"]],
         "explanation":"Identifique a unidade de comprimento."},
        {"label":"Medir no mapa","rows":[["Marcas","Dois intervalos"]],
         "explanation":"Conte quantos intervalos o percurso atravessa."},
        {"label":"Comparar distâncias","rows":[["Trecho maior","Trilha"]],
         "explanation":"Compare as medidas usando a mesma unidade."}
      ]
    },
    "fractionModel": {
      "selected": 1, "total": 2, "caption": "Metade da régua está marcada.",
      "equivalent": {"selected": 2, "total": 4, "caption": "Duas de quatro marcas."}
    },
    "formulaGuide": {
      "idea": "Multiplique as marcas pela escala.",
      "equations": ["D=nm"], "symbols": [["m","metros por marca"]],
      "notes": ["A distância cresce com o número de marcas."],
      "example": {
        "prompt": "Uma trilha ocupa cinco marcas. Qual é sua extensão?",
        "method": "Leia a distância por marca.",
        "steps": ["5=5\\times1"], "notes": ["Cada marca vale um metro."],
        "answer": "A trilha mede cinco metros."
      }
    },
    "concept": null, "unit": null, "application": null
  }'
);
