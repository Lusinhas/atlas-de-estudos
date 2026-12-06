# Contas e acesso ao Atlas

Uma instalação nova exige login para ler o acervo. O cadastro público e a confirmação de e-mail começam desativados. A página **Início** mostra a apresentação completa do Atlas a qualquer visitante. Selecione **Entrar** no cabeçalho para acessar sua conta. Ao abrir uma aula ou questão protegida, você volta ao material escolhido depois de entrar. Links diretos para aulas, questões e mídias também exigem sessão. O Swagger descreve as operações de integração do acervo e segue a mesma política de acesso.

## Identificar minha conta

Em **Minha conta → Nome de usuário**, escolha um identificador de 3 a 32 caracteres. Use letras de A a Z, números, pontos, hífens e sublinhados. A grafia escolhida aparece no perfil. O Atlas considera `Ana.42` e `ana.42` o mesmo nome. Ao trocar ou remover um nome, ele fica disponível para outra conta. Para remover o identificador, apague o campo e salve. O acesso à plataforma continua usando e-mail e senha.

## Administrar o acesso

No modo restrito, entre pelo **Início** com o e-mail e a senha da sua conta. A mesma sessão libera o painel `/admin` para os cargos autorizados.

| Cargo | Permissões |
| --- | --- |
| Estudante | Acessar o acervo e usar os recursos de estudo. |
| Editor | Acessar o acervo e editar conteúdo no painel. |
| Administrador | Editar conteúdo, gerir contas e cargos e mudar a política de acesso. |

No painel administrativo, abra o menu da conta e selecione **Contas e acesso**. Em **Acesso à plataforma**, marque **Permitir que estudantes criem contas** para abrir o cadastro no site. Todo cadastro feito pelo visitante recebe o cargo **Estudante**. Com o cadastro fechado, use **Criar conta de estudante** no painel para cadastrar uma pessoa. A troca de cargo ou a desativação encerra as sessões daquela conta.

Para abrir o cadastro pela configuração do ambiente, use `ATLAS_STUDENT_REGISTRATION_OPEN=1` no Worker do backend. Em desenvolvimento, inicie com `ATLAS_STUDENT_REGISTRATION_OPEN=1 make dev`. Para publicar pelo GitHub Actions, adicione a variável ao ambiente `production` e execute o fluxo de publicação. Use `0` para fechar o cadastro. Qualquer valor preenchido bloqueia a opção no painel. Para voltar à preferência salva, deixe a variável vazia ou remova-a da configuração. O Atlas conserva a preferência salva e continua aplicando a política de confirmação de e-mail.

Quando o cadastro exige confirmação, o site abre **Confira seu e-mail**. Quem acabou de se cadastrar pode solicitar outro envio nessa tela. O endereço fica apenas na memória da aba até sair desse fluxo ou recarregar a página.

Desmarque **Exigir login para acessar o acervo** para permitir leitura anônima. Nesse modo, o painel usa as credenciais editoriais próprias, definidas no provisionamento. Para voltar ao modo restrito, mantenha pelo menos um administrador ativo, com o e-mail confirmado se essa política estiver ligada. Antes de salvar, confirme que consegue entrar com essa conta.

Para usar o modo aberto pela configuração do ambiente, defina `ATLAS_STUDENT_ACCESS_REQUIRED=0` no Worker do backend. Em desenvolvimento, inicie com `ATLAS_STUDENT_ACCESS_REQUIRED=0 make dev`. No GitHub Actions, adicione a variável ao ambiente `production` e execute o fluxo de publicação. Use `1` para exigir login. Qualquer valor preenchido bloqueia a opção no painel. Para voltar à preferência salva, deixe a variável vazia ou remova-a da configuração. O modo aberto libera a leitura do acervo e continua exigindo credenciais editoriais no painel.

## Escolher uma nova senha

Use uma frase única ou uma senha gerada pelo seu gerenciador. O Atlas pede pelo menos 15 caracteres, sem contar espaços nas extremidades, e aceita até 512 bytes em UTF-8. Você pode colar o texto e usar letras acentuadas, espaços e outros caracteres Unicode.

O cadastro, a criação pelo painel, a troca e a recuperação usam a mesma verificação local. Evite senhas comuns com números no fim, sequências de teclado, repetições e o identificador da sua conta, incluindo o e-mail ou a parte antes do `@`. Sua senha atual continua funcionando até você trocá-la.

## Lembrar o login

Na entrada, marque **Lembrar de mim** para manter a sessão ao fechar e reabrir o navegador, até completar oito horas após concluir o login. A opção começa desmarcada. Nesse caso, o navegador recebe um cookie de sessão e pode preservá-lo se tiver restauração de abas ativa. O limite de oito horas vale nos dois casos. Enquanto a segunda etapa estiver pendente, o login tem cinco minutos para ser concluído e o cookie continua sendo de sessão.

## Confirmar endereços de e-mail

No Worker do backend, use `ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED=1` para exigir confirmação ou `0` para dispensá-la. Um valor preenchido bloqueia essa opção no painel. Deixe a variável vazia ou ausente para voltar à preferência salva. No GitHub Actions, configure-a no ambiente `production`.

1. No painel da Cloudflare, configure o **Email Sending** e verifique o domínio do remetente. No plano gratuito, o serviço só envia para destinatários verificados na Cloudflare. Para cadastrar estudantes com endereços arbitrários, use o plano pago.
2. Configure `STUDENT_EMAIL_FROM` com o endereço autorizado e `WEB_DOMAIN` com a origem HTTPS do frontend. No GitHub Actions, use as variáveis do ambiente `production`. A publicação configura o binding `STUDENT_EMAIL` e fornece a origem ao Worker do backend.
3. No painel do Atlas, marque **Exigir verificação de e-mail** e use **Salvar configurações**. Em modo restrito, mantenha um administrador já confirmado. Confira o fluxo com um destinatário aceito pelo plano.

O link abre o **Início** e leva o código no fragmento, depois de `#`. O navegador não envia esse fragmento ao pedir a página ao servidor. O código vence em 30 minutos e a confirmação invalida os demais links emitidos para aquela conta. Para pedir outro link, use **Reenviar e-mail de verificação** na entrada.

Se a confirmação estiver ativa e faltar o binding, o remetente ou a origem, o cadastro público e a criação pelo painel ficam bloqueados antes de gravar a conta. Se o envio falhar depois de a conta ser criada, ela permanece pendente. Restabeleça a entrega e peça o reenvio.

| Documentação da Cloudflare | Quando consultar |
| --- | --- |
| [Ajustar o envio de e-mails na Cloudflare](https://developers.cloudflare.com/email-service/) | Configurar o serviço para o domínio do remetente. |
| [Planos e limites de envio](https://developers.cloudflare.com/email-service/platform/pricing/) | Conferir os destinatários aceitos e os limites do plano. |

## Recuperar a senha

Com o envio de e-mail configurado, use **Esqueci minha senha** na entrada e informe o endereço da conta. A tela confirma o pedido da mesma forma para qualquer endereço, inclusive se houver falha temporária no envio. Se a mensagem não chegar, aguarde alguns minutos antes de pedir um novo link.

Sem a configuração de envio, a opção some da tela de entrada, e os links já emitidos ficam suspensos. A recuperação volta a funcionar se o envio for restaurado, dentro do prazo original de cada link. Isso vale mesmo com a confirmação de e-mail desligada.

1. Abra a mensagem **Redefina sua senha no Atlas** e siga o link em até 15 minutos.
2. Escolha a nova senha. Se você cadastrou um aplicativo autenticador, abra-o e informe o código de seis dígitos do Atlas. Isso também vale para quem tem uma passkey além do aplicativo. Se cadastrou apenas uma passkey, confirme com ela quando o navegador pedir. Quem usa somente e-mail e senha pode prosseguir direto.
3. Salve a alteração e entre novamente. O Atlas encerra as sessões em outros aparelhos e invalida os demais links de recuperação. Seus fatores continuam cadastrados. Se o aplicativo ainda mostrar um código que você acabou de usar, espere o próximo código para entrar.

Se o link vencer, volte a **Esqueci minha senha** para solicitar outro. Cadastrar ou remover um fator também invalida os links enviados anteriormente. O novo link usa a configuração de segurança atual da sua conta.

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
| Encontrar outros procedimentos do Atlas | [Índice dos guias](README.md) |
