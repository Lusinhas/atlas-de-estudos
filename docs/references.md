# Referências da reescrita

O ponto de partida visual foi a instância indicada pelo proprietário. As referências técnicas abaixo orientaram decisões de implementação. [Atlas publicado](https://atlas.lucinhas.workers.dev/)

| Fonte consultada | Decisão no Atlas |
| --- | --- |
| Código do Axum, mantido pelo projeto Tokio | Registrar caminhos e métodos no roteador e injetar os bindings por requisição. O adaptador usa o serviço Tower no runtime da Cloudflare. [Roteador Axum](https://github.com/tokio-rs/axum/tree/main/axum/src/routing) · [Exemplo oficial](https://github.com/tokio-rs/axum/tree/main/examples/hello-world) |
| Código do SDK Rust da Cloudflare | Usar as operações preparadas do D1 para filtros, IDs e gravações. O Worker recebe os arquivos pelo binding R2. [Implementação do D1](https://github.com/cloudflare/workers-rs/blob/main/worker/src/d1/mod.rs) · [Rust em Workers](https://developers.cloudflare.com/workers/languages/rust/) |
| Código do GitHub Primer | Usar botões nativos para ações, links para navegação e rótulos acessíveis nos controles que só exibem ícones. [Button](https://github.com/primer/react/blob/main/packages/react/src/Button/Button.tsx) · [ButtonBase](https://github.com/primer/react/blob/main/packages/react/src/Button/ButtonBase.tsx) |
| Código do Cloudflare Pingora | A separação entre verificação de saúde e descoberta de serviços orientou a inspeção da API. No Atlas, a plataforma entrega a requisição à API pelo binding de serviço. [Pingora](https://github.com/cloudflare/pingora/blob/main/pingora-load-balancing/src/lib.rs) · [Service bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/) |
| Guia de prevenção de CSRF da OWASP | As operações editoriais autenticadas conferem a origem e exigem um token nas mutações. O teste de integração verifica a rejeição antes da escrita. [Guia da OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) |
| Artigo *Rendering on the web*, do web.dev | Entregar HTML navegável na primeira resposta e hidratar no navegador os filtros, formulários e estados privados. O navegador carrega os dados usados pelas páginas interativas. [Artigo](https://web.dev/articles/rendering-on-the-web) |
| Rust API Guidelines e Clippy | Expor interfaces pequenas entre transporte e funcionalidades e executar as verificações no alvo WebAssembly distribuído ao Worker. [Rust API Guidelines](https://rust-lang.github.io/api-guidelines/checklist.html) · [Clippy](https://doc.rust-lang.org/clippy/) |
