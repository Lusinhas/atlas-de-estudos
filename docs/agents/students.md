# Acesso de estudantes

O cadastro de estudante tem identidade e sessão próprias. O navegador usa uma sessão completa para consultar o acervo quando a instalação exige login. A página inicial reúne as ações de entrada e confirmação. Uma sessão pendente é válida apenas para concluir a segunda etapa. A API consulta validade, estado da conta e política de confirmação de e-mail no D1. Os fluxos autenticados do painel continuam usando sessão editorial e proteção CSRF próprias.

## services/backend/crates/functionality/src/handlers/accounts/student/

- [credentials.rs](../../services/backend/crates/functionality/src/handlers/accounts/student/credentials.rs) — Valida o e-mail, limita tentativas e verifica credenciais no login do estudante, exigindo e-mail confirmado quando a política pede. Ao sair, revoga a sessão, pede à sala do caderno que feche as conexões em tempo real da sessão e expira o cookie.
- [mod.rs](../../services/backend/crates/functionality/src/handlers/accounts/student/mod.rs) — Agrupa os handlers do estudante para login, saída, troca de senha, perfil e estado da sessão.
- [password.rs](../../services/backend/crates/functionality/src/handlers/accounts/student/password.rs) — Confere a senha atual e a sessão, grava o novo hash Argon2 e revoga todas as sessões do estudante no mesmo lote D1. Na troca feita pela equipe, registra a auditoria e emite uma nova sessão editorial.
- [profile.rs](../../services/backend/crates/functionality/src/handlers/accounts/student/profile.rs) — Grava o nome da própria conta e revalida a sessão no momento da alteração.
- [status.rs](../../services/backend/crates/functionality/src/handlers/accounts/student/status.rs) — Combina a política pública efetiva e a disponibilidade da recuperação com o estado e os métodos disponíveis para a própria sessão.

## services/backend/crates/functionality/src/handlers/accounts/policy/

- [gate.rs](../../services/backend/crates/functionality/src/handlers/accounts/policy/gate.rs) — Aplica a política efetiva do acervo e impede que caches compartilhem respostas privadas. Deixa `/api/sections`, `/api/site` e os ícones em `/api/site/icon/` abertos a visitantes, sem reescrever o cache público dessas respostas.
- [mod.rs](../../services/backend/crates/functionality/src/handlers/accounts/policy/mod.rs) — Expõe o filtro que aplica a política de acesso ao acervo.

## services/backend/crates/functionality/src/services/accounts/policy/

- [fields.rs](../../services/backend/crates/functionality/src/services/accounts/policy/fields.rs) — Valida a forma do endereço de e-mail e a normaliza para cadastro e autenticação. Os testes conferem a normalização e a recusa de endereços malformados ou longos demais.
- [mod.rs](../../services/backend/crates/functionality/src/services/accounts/policy/mod.rs) — Expõe a validação do e-mail, os limites por rede e por conta, o nome de usuário e a leitura das políticas de acesso.
- [network.rs](../../services/backend/crates/functionality/src/services/accounts/policy/network.rs) — Cria os limitadores do estudante por ação e endereço de rede, com contador adicional por conta quando a operação recebe um e-mail.
- [settings.rs](../../services/backend/crates/functionality/src/services/accounts/policy/settings.rs) — Lê as políticas do D1, guardadas na memória do isolado, combina-as com as substituições de ambiente e limpa a memória após uma gravação administrativa.
- [username.rs](../../services/backend/crates/functionality/src/services/accounts/policy/username.rs) — Valida o formato do nome e distingue a remoção explícita de um campo ausente. Os testes conferem os limites do nome e a recusa de campos extras.

## services/backend/crates/functionality/src/services/accounts/session/

- [admin.rs](../../services/backend/crates/functionality/src/services/accounts/session/admin.rs) — Emite sessões com expiração e cookies. Na troca de senha, revalida a sessão, registra a ação e revoga as sessões anteriores no mesmo lote.
- [cookies.rs](../../services/backend/crates/functionality/src/services/accounts/session/cookies.rs) — Lê o identificador opaco da sessão e escreve o cookie com proteção de transporte e de acesso pelo navegador. Os testes conferem o formato do token e os atributos `SameSite=Lax`, `HttpOnly`, `Secure` e `Max-Age`.
- [identity.rs](../../services/backend/crates/functionality/src/services/accounts/session/identity.rs) — Consulta a sessão, verifica sua fase e confere de novo a senha para operações sensíveis. A consulta também serve ao reconhecimento da equipe nas seções ocultas.
- [issue.rs](../../services/backend/crates/functionality/src/services/accounts/session/issue.rs) — Vincula a sessão ao estado atual de senha e fatores e troca sua credencial ao concluir a segunda etapa.
- [mod.rs](../../services/backend/crates/functionality/src/services/accounts/session/mod.rs) — Expõe os cookies, a identificação, a emissão e a promoção das sessões de estudante e a sessão editorial.

`GET /api/student/session` inclui `username` na sessão completa. O valor é uma string ou `null`. A sessão anônima e a credencial pendente omitem o campo. `PATCH /api/student/profile` recebe apenas `username`, exige a sessão completa da própria conta e a origem do site e devolve o valor gravado. Envie `null` para remover. Nomes inválidos recebem `400 INVALID_USERNAME` e uma colisão recebe `409 USERNAME_TAKEN`.

Trate mudanças de identidade como alterações de segurança. Confira o acesso direto à API, o HTML inicial, mídias, respostas condicionais, o estado do navegador e a autorização depois de remover ou desativar uma conta. Dados de estudante, senhas, códigos, cookies, desafios e links de confirmação nunca devem entrar em mensagens de erro ou na especificação pública.

- [Árvore do backend](backend.md)
- [Fluxos da plataforma](features.md)

## Identidade editorial compartilhada

- [delegated.rs](../../services/backend/crates/functionality/src/services/accounts/access/delegated.rs) — Valida a sessão de estudante com cargo editorial, exige origem e CSRF nas gravações e revalida a autorização no mesmo lote da auditoria. No modo público, preserva a sessão editorial independente. Os testes conferem quais cargos contam como equipe e que a gestão de contas fica com administradores.
