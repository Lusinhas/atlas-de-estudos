import { ClientForm } from "@/application/data/browser";
import { Button, Disclosure, Icon, OperationNotice } from "@/ui";

import { useAccount } from "./actions";
import { PasswordFields } from "./fields";

export function Session({ username }: { username: string }) {
  const { change, logout, message } = useAccount();

  return (
    <Disclosure className="deskAccount" title={<AccountName username={username} />}>
      <ClientForm onSubmit={change} className="accountForm">
        <PasswordFields />
        <div className="accountCommands">
          <Button type="submit">Alterar senha</Button>
          <Button variant="light" onClick={logout}>
            <Icon name="logout" size={16} />
            Sair da sessão
          </Button>
        </div>
      </ClientForm>
      <OperationNotice message={message} />
    </Disclosure>
  );
}

function AccountName({ username }: { username: string }) {
  return (
    <span className="accountName">
      <span className="accountAvatar">
        <Icon name="user" size={23} />
      </span>
      <span>
        <small>Conta editorial</small>
        <strong>{username}</strong>
      </span>
    </span>
  );
}
