export const help = `Extração de questões para o Atlas

bun run extract:questions --pdf prova.pdf --key gabarito.pdf --id prova-2025
bun run extract:questions --batch services/api/data/extraction.json --out dist/extracao

--pdf, --key          Arquivo local ou URL do caderno e do gabarito
--kind                auto, objective, written ou sum (somatória)
--version             Versão impressa no gabarito, por exemplo Q/Z
--expected            Total de questões previsto no caderno
--only, --skip        Números a selecionar ou excluir (ex.: 1,4-8)
--pages, --keyPages   Páginas físicas, contando a capa como 1 (ex.: 3-6)
--section             Prefixo impresso das discursivas, por exemplo F
--columns             auto, one ou two
--catalog             questions.ndjson do acervo para recuperar chaves e dificuldade
--ocr                 Idiomas para páginas digitalizadas (ex.: por+eng; requer Tesseract)
--jobs                Quantidade de cadernos processados em paralelo (padrão 2)

O manifesto é uma lista com id e pdf por caderno. Caminhos locais são relativos
ao manifesto. only, skip, pages e keyPages são listas de inteiros no JSON.
aliases aceita chaves históricas adicionais do mesmo caderno. sourceUrl e
answerUrl registram a origem dos arquivos locais. Cada latest.json aponta para
o resultado correspondente, com questões, mídias e evidência por página.
No manifesto, figures aceita sha256 do PDF e regions com page, box [x, y, direita,
base] em pontos a partir do canto superior esquerdo e owners da evidência.
Em batch.json, reusedFigures conta recortes aproveitados de um resultado prévio
após conferir o SHA-256. PDF, geometria e versão do leitor identificam o recorte.`;
