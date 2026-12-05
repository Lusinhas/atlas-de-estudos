# Conferir a interface do Atlas

Uma resposta HTTP 200 confirma que a página abriu. A comparação visual verifica também o que o estudante vê e consegue fazer. Use a mesma versão do Chromium, a mesma fonte de dados e as mesmas dimensões nas duas execuções. No curso de Matemática, por exemplo, trocar a capa da disciplina pela capa do treino ou colocar uma aula na etapa errada muda a experiência mesmo que a rota continue respondendo.

## Comparar duas versões

Inicie as versões de referência e candidata em endereços distintos. A suíte de estudo precisa do curso de Matemática com a aula de frações e suas etapas presentes nas duas instalações. Use uma cópia de teste do acervo para reproduzir conteúdo. Mantenha os registros pessoais e as contas editoriais fora dessa cópia.

Na raiz, execute a primeira linha contra a versão que serve de referência. A segunda usa as imagens geradas para conferir a candidata em desktop (1280 × 900) e celular (390 × 844).

```sh
ATLAS_TEST_URL=http://127.0.0.1:8787 bun run --cwd tests browser --config=visual/config.ts --update-snapshots=all
ATLAS_TEST_URL=http://127.0.0.1:8788 bun run --cwd tests browser --config=visual/config.ts
```

As referências ficam em `.atlas/visual-reference`. Quando uma comparação falhar, abra a referência, a captura atual e a diferença em `.atlas/visual-run`. Antes de atualizar a referência, confira se a diferença veio dos dados, da interface ou do estado do navegador. [Suíte visual](../tests/visual)

## Conferência da restauração

- As 41 imagens estáticas da instalação anterior foram servidas pelo Worker com o mesmo SHA-256 da referência. As 198 folhas de estilo originais também foram preservadas integralmente.
- As capturas da página inicial inteira coincidiram em 1440 e 390 pixels de largura. A biblioteca e a página de Matemática, inclusive com uma etapa aberta, coincidiram em 1280 × 900 e 390 × 844. O curso de Matemática manteve as 12 etapas e as 32 aulas complementares. A ordem e os vínculos foram comparados nos 15 cursos.
- A navegação entre páginas levou 230 ms, a expansão da FAQ levou 330 ms e as transições dos créditos levaram 150 e 170 ms nas duas versões. Com movimento reduzido, as durações medidas foram zero.
- A verificação de navegação percorreu 30 endereços em dois tamanhos de tela, incluindo uma página inexistente e os dois fluxos novos com endereço próprio. Os testes de edição, sincronização e leitura sem rede usaram armazenamento isolado. O catálogo parcial de teste tem contagens diferentes das de produção.

[Curso de Matemática na interface restaurada](images/mathematics.webp)

## O que conferir em uma publicação

| Superfície | Conferência |
| --- | --- |
| Página inicial e cabeçalho | Confira a ilustração, a tipografia, o rodapé e as duas faixas de navegação. Abra a busca com o teclado, feche-a com Escape e confira o retorno do foco. |
| Cursos, treinos e leitor | Abra a capa da disciplina, expanda e recolha etapas, siga o link de uma aula e alterne os modos de leitura. Confira a sequência da etapa, as figuras, os exercícios e as atividades interativas. |
| Questões, provas e redações | Confira questões de múltipla escolha e somatório, cadernos da mesma edição de uma prova, uma proposta com imagem, um modelo e o repertório. |
| Movimento | Observe a transição de rota, a expansão da FAQ e os créditos. Repita com a preferência de movimento reduzido. Uma captura estática cobre apenas o estado final. |
| Caderno e administração | Em estado local de teste, registre respostas, edite a mesma anotação em duas abas, conecte dois aparelhos e abra uma aula após desligar a rede. Entre no painel e confira os estados de edição e conflito. |
| Novidades | Faça um simulado, registre o motivo de um erro e revele pistas em etapas. São fluxos próprios da versão com o backend Rust. |

[Guia de estudo](study.md) · [Testes de navegador](../tests/browser) · [Operação local](operations.md)
