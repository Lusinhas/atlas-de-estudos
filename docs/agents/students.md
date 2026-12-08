# Acesso de estudantes

O cadastro de estudante tem identidade e sessão próprias. O navegador usa uma sessão completa para consultar o acervo quando a instalação exige login. A página inicial reúne as ações de entrada e confirmação. Uma sessão pendente é válida apenas para concluir a segunda etapa. A API consulta validade, estado da conta e política de confirmação de e-mail no D1. Os fluxos autenticados do painel continuam usando sessão editorial e proteção CSRF próprias.

## services/backend/src/features/student/

- [mod.rs](../../services/backend/src/features/student/mod.rs) — Registra as operações de login, consulta de sessão e saída do estudante.
- **policy/**
  - [mod.rs](../../services/backend/src/features/student/policy/mod.rs) — Lê as políticas do D1 e de ambiente. Aplica limites por ação e endereço de rede, com contador adicional por conta quando a operação recebe um e-mail.
  - [access.rs](../../services/backend/src/features/student/policy/access.rs) — Aplica a política efetiva do acervo e impede que caches compartilhem respostas privadas. Deixa `/api/sections`, `/api/site` e os ícones em `/api/site/icon/` abertos a visitantes, sem reescrever o cache público dessas respostas.
  - [fields.rs](../../services/backend/src/features/student/policy/fields.rs) — Valida a forma do endereço de e-mail e a normaliza para cadastro e autenticação.
- **profile/**
  - [mod.rs](../../services/backend/src/features/student/profile/mod.rs) — Grava o nome da própria conta e revalida a sessão no momento da alteração.
  - [username.rs](../../services/backend/src/features/student/profile/username.rs) — Valida o formato do nome e distingue a remoção explícita de um campo ausente.
- **session/**
  - [mod.rs](../../services/backend/src/features/student/session/mod.rs) — Expõe as operações de identificação, emissão e promoção de sessões aos módulos que delas precisam.
  - [cookies.rs](../../services/backend/src/features/student/session/cookies.rs) — Lê o identificador opaco da sessão e escreve o cookie com proteção de transporte e de acesso pelo navegador.
  - [identity.rs](../../services/backend/src/features/student/session/identity.rs) — Consulta a sessão, verifica sua fase e confere de novo a senha para operações sensíveis. A consulta também serve ao reconhecimento da equipe nas seções ocultas.
  - [issue.rs](../../services/backend/src/features/student/session/issue.rs) — Vincula a sessão ao estado atual de senha e fatores e troca sua credencial ao concluir a segunda etapa.
- **signin/**
  - [mod.rs](../../services/backend/src/features/student/signin/mod.rs) — Agrupa a autenticação por senha e a leitura do estado da sessão.
  - [credentials.rs](../../services/backend/src/features/student/signin/credentials.rs) — Valida origem, limita tentativas e verifica credenciais no login. Ao sair, revoga a sessão, pede à sala do caderno que feche as conexões em tempo real da sessão e expira o cookie.
  - [password.rs](../../services/backend/src/features/student/signin/password.rs) — Confere a senha atual e a sessão, grava o novo hash Argon2 e revoga todas as sessões do estudante no mesmo lote D1.
  - [status.rs](../../services/backend/src/features/student/signin/status.rs) — Combina a política pública efetiva com o estado e os métodos disponíveis para a própria sessão.

`GET /api/student/session` inclui `username` na sessão completa. O valor é uma string ou `null`. A sessão anônima e a credencial pendente omitem o campo. `PATCH /api/student/profile` recebe apenas `username`, exige a sessão completa da própria conta e a origem do site e devolve o valor gravado. Envie `null` para remover. Nomes inválidos recebem `400 INVALID_USERNAME` e uma colisão recebe `409 USERNAME_TAKEN`.

Trate mudanças de identidade como alterações de segurança. Confira o acesso direto à API, o HTML inicial, mídias, respostas condicionais, o estado do navegador e a autorização depois de remover ou desativar uma conta. Dados de estudante, senhas, códigos, cookies, desafios e links de confirmação nunca devem entrar em mensagens de erro ou na especificação pública.

- [Árvore do backend](backend.md)
- [Fluxos da plataforma](features.md)

## Identidade editorial compartilhada

- [delegated.rs](../../services/backend/src/features/account/access/delegated.rs) — Valida a sessão de estudante com cargo editorial, exige CSRF nas gravações e revalida a autorização no mesmo lote da auditoria. No modo público, preserva a sessão editorial independente. Reconhece como equipe, nos dois modos, a sessão completa de estudante com cargo de editor ou administrador, que abre as seções ocultas.
