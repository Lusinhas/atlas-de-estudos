# Contas e acesso ao Atlas

Uma instalação nova exige login para ler o acervo. O cadastro público e a confirmação de e-mail começam desativados. A página **Início** mostra a apresentação completa do Atlas a qualquer visitante. Selecione **Entrar** no cabeçalho para acessar sua conta. Ao abrir uma aula ou questão protegida, você volta ao material escolhido depois de entrar. Links diretos para aulas, questões e mídias também exigem sessão. O Swagger descreve as operações de integração do acervo e segue a mesma política de acesso.

## Administrar o acesso

No modo restrito, entre pelo **Início** com o e-mail e a senha da sua conta. A mesma sessão libera o painel `/admin` para os cargos autorizados.

| Cargo | Permissões |
| --- | --- |
| Estudante | Acessar o acervo e usar os recursos de estudo. |
| Editor | Acessar o acervo e editar conteúdo no painel. |
| Administrador | Editar conteúdo, gerir contas e cargos e mudar a política de acesso. |

Em **Acesso à plataforma**, marque **Permitir que estudantes criem contas** para abrir o cadastro no site. Todo cadastro feito pelo visitante recebe o cargo **Estudante**. Com o cadastro fechado, use **Criar conta de estudante** no painel para cadastrar uma pessoa. A troca de cargo ou a desativação encerra as sessões daquela conta.

Desmarque **Exigir login para acessar o acervo** para permitir leitura anônima. Nesse modo, o painel usa as credenciais editoriais próprias, definidas no provisionamento. Para voltar ao modo restrito, mantenha pelo menos um administrador ativo, com o e-mail confirmado se essa política estiver ligada. Antes de salvar, confirme que consegue entrar com essa conta.

## Lembrar o login

Na entrada, marque **Lembrar de mim** para manter a sessão ao fechar e reabrir o navegador, até completar oito horas após concluir o login. A opção começa desmarcada. Nesse caso, o navegador recebe um cookie de sessão e pode preservá-lo se tiver restauração de abas ativa. O limite de oito horas vale nos dois casos. Enquanto a segunda etapa estiver pendente, o login tem cinco minutos para ser concluído e o cookie continua sendo de sessão.

## Confirmar endereços de e-mail

1. No painel da Cloudflare, configure o **Email Sending** e verifique o domínio do remetente. No plano gratuito, o serviço só envia para destinatários verificados na Cloudflare. Para cadastrar estudantes com endereços arbitrários, use o plano pago.
2. Configure `STUDENT_EMAIL_FROM` com o endereço autorizado e `WEB_DOMAIN` com a origem HTTPS do frontend. No GitHub Actions, use as variáveis do ambiente `production`. A publicação configura o binding `STUDENT_EMAIL` e fornece a origem ao Worker do backend.
3. No painel do Atlas, marque **Exigir verificação de e-mail** e use **Salvar configurações**. Em modo restrito, mantenha um administrador já confirmado. Confira o fluxo com um destinatário aceito pelo plano.

O link abre o **Início** e leva o código no fragmento, depois de `#`. O navegador não envia esse fragmento ao pedir a página ao servidor. O código vence em 30 minutos e a confirmação invalida os demais links emitidos para aquela conta. Para pedir outro link, use **Reenviar e-mail de verificação** na entrada.

Se a confirmação estiver ativa e faltar o binding, o remetente ou a origem, o cadastro público e a criação pelo painel ficam bloqueados antes de gravar a conta. Se o envio falhar depois de a conta ser criada, ela permanece pendente. Restabeleça a entrega e peça o reenvio.

[Ajustar o envio de e-mails na Cloudflare](https://developers.cloudflare.com/email-service/)
[Planos e limites de envio](https://developers.cloudflare.com/email-service/platform/pricing/)

## Recuperar a senha

Use **Esqueci minha senha** na entrada e informe o e-mail da conta. A solicitação tem a mesma resposta mesmo que o endereço não tenha uma conta ativa. A recuperação precisa da configuração de envio acima, mesmo com a confirmação de e-mail desligada.

Abra o link recebido em até 15 minutos e escolha uma nova senha. Ao salvar, o Atlas encerra as sessões anteriores, inclusive as que aguardavam a segunda etapa, e invalida os outros links de recuperação. Entre novamente com a nova senha e conclua a segunda etapa se seus fatores estiverem ativos.

## Habilitar a segunda etapa

Em **Minha conta**, cadastre uma passkey ou um autenticador que gere códigos TOTP. Uma conta aceita os dois métodos ao mesmo tempo. Nos próximos logins, digite primeiro a senha e depois conclua a entrada com um dos métodos ativos.

Em produção, salve `ATLAS_STUDENT_MFA_KEY` como segredo do **Worker do backend**, em **Settings → Variables and Secrets**. Use 32 bytes aleatórios em hexadecimal, totalizando 64 caracteres. Guarde uma cópia em um gerenciador de segredos com acesso restrito. A chave protege os segredos dos autenticadores TOTP. Ao restaurar o D1, recupere a mesma chave para manter esses autenticadores utilizáveis.

## Preparar e recuperar uma instalação

- No computador, rode `make setup`, `make admin` e `make dev`. O provisionamento mostra a senha do primeiro administrador e, quando provisionado, a do editor do modo aberto. Use a conta administrativa no **Início**. Para testar em separado, escolha outro `STATE`. Mantenha nesse diretório o D1 e a chave de segunda etapa local.
- Para o primeiro administrador de produção, use `make admin-plan` com `ATLAS_ADMIN_EMAIL` e `ATLAS_ADMIN_SQL`. O comando gera o SQL privado e as credenciais iniciais. Confira o D1 de destino antes de aplicar o arquivo. Guarde as senhas em um gerenciador e proteja o SQL, que contém hashes de senha.
- Antes de mudar o controle de acesso em produção, guarde um marcador do D1 e confira se é possível recuperar a chave de segunda etapa do backend. Depois da mudança, confira o **Início** em janela privada e entre novamente com a conta administrativa.

| Procedimento | Guia |
| --- | --- |
| Preparar um estado isolado | [Instalação local](local.md) |
| Provisionar e conferir produção | [Publicação passo a passo](deployment.md) |
| Guardar uma cópia e recuperar uma instalação | [Operação](operations.md) |
| Consultar o Swagger e os contratos publicados | [API e Swagger](api.md) |

[Voltar para os guias](README.md)
