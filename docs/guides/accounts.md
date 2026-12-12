# Contas e acesso

Este guia explica como funcionam as contas do Atlas. A primeira parte serve para quem estuda: entrar, escolher a senha, recuperar o acesso e proteger a conta. A segunda parte serve para quem administra uma instalação: decidir quem pode ler, quem pode criar conta e quem pode editar o acervo.

## Como o acesso funciona

Uma instalação nova é **restrita**: só quem tem conta lê o acervo. A página **Início** continua aberta a qualquer visitante e apresenta o Atlas.

- Para entrar, use **Entrar** na barra superior e informe seu e-mail e sua senha.
- Se você tentou abrir uma aula ou questão antes de entrar, o Atlas leva você de volta a ela depois da entrada.
- Links diretos para aulas, questões, imagens e a documentação da API também pedem a entrada.
- O cadastro público e a confirmação de e-mail começam desligados. Quem administra pode ligá-los.

Cada conta tem um cargo:

| Cargo | O que pode fazer |
| --- | --- |
| Estudante | Ler o acervo e usar os recursos de estudo. |
| Editor | Ler o acervo e editar o conteúdo na **Área editorial**. |
| Administrador | Editar o conteúdo, criar contas, mudar cargos e mudar as regras de acesso. |

## Para quem estuda

### Quero escolher um nome de usuário

1. Abra **Minha conta** e vá para **Perfil**.
2. Em **Nome de usuário**, escreva de 3 a 32 caracteres. Use letras de A a Z, números, pontos, hífens e sublinhados.
3. Salve. O nome aparece no seu perfil do jeito que você escreveu.

O Atlas não diferencia maiúsculas de minúsculas: `Ana.42` e `ana.42` são o mesmo nome. Para remover o nome, apague o campo e salve. Um nome trocado ou removido fica livre para outra pessoa. Você continua entrando com e-mail e senha.

### Quero criar uma senha que o Atlas aceite

- Use pelo menos 15 caracteres. Espaços no começo e no fim não contam.
- O limite é de 512 bytes, o que cabe uma frase bem longa.
- Pode colar a senha, usar um gerenciador de senhas, letras acentuadas e espaços.
- Evite senhas comuns, números no fim de uma palavra, sequências do teclado, repetições e qualquer parte do seu e-mail.

Uma frase longa que só você conhece, ou uma senha criada pelo gerenciador, costuma funcionar bem. A regra vale para o cadastro, para a troca de senha, para a recuperação e para as contas criadas pela equipe. Uma senha antiga continua valendo até você trocá-la.

### Quero continuar conectado

Na tela de entrada, marque **Lembrar de mim**. Assim a sessão continua mesmo se você fechar e abrir o navegador.

- A sessão dura no máximo oito horas depois da entrada, com ou sem essa opção.
- Sem a opção, a sessão termina quando o navegador fecha. Alguns navegadores que restauram as abas podem mantê-la aberta.
- Se a conta tem segunda etapa, você tem cinco minutos para concluí-la depois de digitar a senha.

### Quero confirmar meu e-mail

Algumas instalações pedem que você confirme o endereço depois do cadastro. Nesse caso:

1. Depois do cadastro, o Atlas mostra a tela **Confira seu e-mail**.
2. Abra a mensagem que chegou e siga o link em até 30 minutos. Se não encontrar, confira a caixa de spam.
3. Se a mensagem não chegou, use **Reenviar e-mail** na mesma tela. O Atlas só lembra o endereço enquanto essa tela estiver aberta. Se você recarregar a página ou sair dela, peça ajuda à equipe da instalação.

Enquanto o e-mail não for confirmado, a entrada mostra “Confirme o seu e-mail para entrar.”. Cada link funciona uma vez. Ao confirmar, os outros links enviados para a mesma conta deixam de valer.

### Esqueci minha senha

O botão **Esqueci minha senha** só aparece se a instalação estiver configurada para enviar e-mails. Se ele não aparecer, peça à equipe da instalação para redefinir sua senha e troque-a depois em **Minha conta**.

1. Na tela de entrada, selecione **Esqueci minha senha** e informe o e-mail da conta.
2. A tela confirma o pedido sempre do mesmo jeito, mesmo que o endereço não exista. Se a mensagem não chegar, espere alguns minutos antes de pedir outra.
3. Abra a mensagem com o assunto “Atlas: redefina sua senha” e siga o link em até 15 minutos. O começo do assunto é o nome da instalação, que pode ser outro.
4. Escolha a nova senha.
5. Se você usa um aplicativo autenticador, digite o código de seis dígitos do Atlas. Isso vale mesmo se também tiver uma passkey. Se usa só uma passkey, confirme com ela quando o navegador pedir. Se não usa segunda etapa, o link basta.
6. Salve e entre de novo com a nova senha.

Depois da troca, o Atlas encerra suas sessões em outros aparelhos e cancela os outros links de recuperação. A segunda etapa continua cadastrada. Se o aplicativo ainda mostrar o código que você acabou de usar, espere o próximo para entrar.

Se o link vencer, peça outro em **Esqueci minha senha**. Cadastrar ou remover uma passkey ou um autenticador também cancela os links enviados antes. Se a instalação parar de enviar e-mails, os links já enviados ficam suspensos e voltam a funcionar se o envio voltar dentro do prazo de cada um.

### Quero proteger a conta com uma segunda etapa

A segunda etapa pede uma prova extra depois da senha. Assim, quem descobrir sua senha ainda não consegue entrar.

1. Abra **Minha conta** e vá para **Segurança**.
2. Em verificação em duas etapas, cadastre uma **passkey**, que usa a digital, o rosto ou o PIN do aparelho, ou um **aplicativo autenticador**, que mostra códigos de seis dígitos que mudam a cada instante. Você pode cadastrar os dois.
3. Nas próximas entradas, digite a senha e depois confirme com um dos métodos cadastrados.

## Para quem administra

As regras de acesso ficam na **Área editorial**, que você abre pelo menu da conta, no pé do menu lateral. Na área editorial, o grupo **Acesso** tem duas páginas:

- **Contas**: criar contas, mudar o cargo e desativar uma conta.
- **Políticas de acesso**: a caixa **Acesso à plataforma**, com as chaves de cadastro, de login e de confirmação de e-mail, e o botão **Salvar configurações**.

### Quero criar a conta de uma pessoa

1. Na área editorial, abra **Acesso → Contas**.
2. Em **Criar conta**, informe o e-mail, o cargo e uma senha inicial. Funciona mesmo com o cadastro público fechado.
3. Passe a senha à pessoa por um canal seguro e peça que ela a troque em **Minha conta**.

Mudar o cargo ou desativar uma conta encerra todas as sessões daquela conta.

### Quero deixar os estudantes criarem a própria conta

1. Abra **Acesso → Políticas de acesso**.
2. Ligue **Permitir que estudantes criem contas** e use **Salvar configurações**.

Quem se cadastra pelo site sempre recebe o cargo **Estudante**. Com o cadastro fechado, só a equipe cria contas.

### Quero deixar o acervo aberto para visitantes

1. Abra **Acesso → Políticas de acesso**.
2. Desligue **Exigir entrada para acessar o acervo** e use **Salvar configurações**.

No modo aberto, qualquer pessoa lê o acervo. A área editorial passa a usar uma credencial editorial própria, criada junto com o primeiro administrador. A equipe entra por **Mais → Acesso da equipe**.

Para voltar ao modo restrito, mantenha pelo menos um administrador ativo, com o e-mail confirmado se a confirmação estiver ligada. Antes de salvar, confira se você consegue entrar com essa conta.

### Quero exigir a confirmação de e-mail

A confirmação depende do envio de e-mails pela Cloudflare. Configure o envio antes de ligar a opção.

1. No painel da Cloudflare, configure o **Email Sending** e verifique o domínio do remetente. No plano gratuito, o serviço só envia para destinatários verificados na própria Cloudflare. Para aceitar qualquer endereço de estudante, use o plano pago.
2. Na configuração da publicação, preencha `STUDENT_EMAIL_FROM` com o endereço autorizado e `WEB_DOMAIN` com o endereço HTTPS do site. Pelo GitHub Actions, cadastre as duas no ambiente `production`. A publicação liga o serviço de envio ao Worker do backend, o programa que atende a API.
3. Publique de novo, como explica o [guia de publicação](deployment.md).
4. Faça um cadastro de teste com um destinatário que o seu plano aceita e confira se a mensagem chega.
5. No Atlas, abra **Acesso → Políticas de acesso**, ligue **Exigir verificação de e-mail** e use **Salvar configurações**. No modo restrito, tenha um administrador que já confirmou o e-mail.

O link de confirmação leva o código depois do sinal `#`. O navegador não envia essa parte ao servidor quando abre a página.

Se a confirmação estiver ligada e faltar o remetente, o endereço do site ou o serviço de envio, o Atlas recusa novos cadastros e contas criadas pela equipe antes de gravá-los. Se o envio falhar depois de criar a conta, ela fica pendente. Corrija o envio e peça um novo envio.

| Documentação da Cloudflare | Quando consultar |
| --- | --- |
| [Configurar o envio de e-mails](https://developers.cloudflare.com/email-service/) | Preparar o serviço para o domínio do remetente. |
| [Planos e limites de envio](https://developers.cloudflare.com/email-service/platform/pricing/) | Conferir quem pode receber e quantas mensagens o plano permite. |

### Quero travar as regras pela configuração da publicação

Cada chave de **Políticas de acesso** também pode ser definida por uma variável de ambiente do Worker do backend. Uma variável preenchida trava a chave no painel, que mostra **Definido pelo ambiente.**.

| Variável | `1` | `0` |
| --- | --- | --- |
| `ATLAS_STUDENT_REGISTRATION_OPEN` | Abre o cadastro público. | Fecha o cadastro público. |
| `ATLAS_STUDENT_ACCESS_REQUIRED` | Exige login para ler o acervo. | Deixa o acervo aberto a visitantes. |
| `ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED` | Exige a confirmação de e-mail. | Dispensa a confirmação. |

- **No seu computador**, passe a variável antes do comando, na pasta do projeto:

  ```sh
  ATLAS_STUDENT_ACCESS_REQUIRED=0 make dev
  ```

- **Pelo GitHub Actions**, cadastre a variável no ambiente `production` e publique de novo.
- **Pelo terminal**, escreva a variável no arquivo `.env` e publique de novo.
- **Para voltar à escolha do painel**, deixe a variável vazia ou remova-a e publique de novo.

Um valor diferente de `0` e `1` também trava a chave e adota a opção mais restritiva.

### Quero ativar a segunda etapa na instalação publicada

Os aplicativos autenticadores dependem de uma chave secreta guardada no Worker do backend, chamada `ATLAS_STUDENT_MFA_KEY`. O [guia de operação](operations.md) mostra como criá-la e guardá-la. Ao recuperar uma cópia do banco, use a mesma chave, ou os autenticadores cadastrados deixam de funcionar.

### Quero criar o primeiro administrador

- **No seu computador**, rode `make setup`, `make admin` e `make dev`, como explica a [instalação local](local.md).
- **Na instalação publicada**, use `make admin-plan`, como explica o [guia de publicação](deployment.md#8-criar-o-primeiro-administrador).

### Antes de mudar as regras de acesso em produção

1. Registre um marcador do banco D1, como explica o [guia de publicação](deployment.md#4-guardar-um-ponto-de-recuperação).
2. Confira se você tem uma cópia da chave `ATLAS_STUDENT_MFA_KEY`.
3. Faça a mudança.
4. Abra o **Início** numa janela privada e entre de novo com a conta de administrador.

| Próximo passo | Guia |
| --- | --- |
| Testar as regras num computador, sem afetar o site publicado | [Instalação local](local.md) |
| Publicar e criar o primeiro administrador em produção | [Publicação passo a passo](deployment.md) |
| Guardar as chaves e recuperar uma instalação | [Operação e recuperação](operations.md) |
| Consultar o Swagger e os contratos da API | [API e Swagger](api.md) |
| Ver todos os guias | [Índice dos guias](README.md) |
