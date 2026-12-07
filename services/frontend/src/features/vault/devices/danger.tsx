import type { Device } from "~/features/notebook/database";
import { Icon, PanelSummary } from "~/ui/elements";

export const disconnect = {
  id: "local",
  title: "Desconectar este navegador?",
  description: "A sincronização deste aparelho será interrompida.",
  action: "Desconectar este aparelho",
  hint: "Interrompe a sincronização deste navegador. O cofre continua disponível para os outros aparelhos.",
};

export const erase = {
  id: "delete",
  title: "Excluir o cofre deste caderno?",
  description:
    "Os dados do cofre remoto serão excluídos e todos os aparelhos serão desconectados.",
  action: "Excluir cofre remoto",
  hint: "Apaga os registros cifrados do servidor e desconecta todos os aparelhos.",
};

export type Confirmation = typeof erase;

export function detach(device: Device): Confirmation {
  return {
    id: device.id,
    title: "Remover aparelho?",
    description: `O aparelho “${device.name}” sairá da lista. Quem tiver a frase de sincronização ainda poderá acessar o cofre e cadastrar um aparelho.`,
    action: "Remover aparelho",
    hint: "",
  };
}

export function Danger({ choose }: { choose: (request: Confirmation) => void }) {
  return (
    <details className="disclosure nb-panel nb-danger">
      <PanelSummary>
        <Icon name="shield" size={16} />
        Gerenciar vínculo e cofre
        <Icon name="down" size={16} />
      </PanelSummary>
      <div className="disclosure-content">
        <div className="nb-panel-body">
          {[disconnect, erase].map((request) => (
            <div className="nb-danger-row" key={request.id}>
              <p>{request.hint}</p>
              <button
                type="button"
                className={request === erase ? "button danger" : "button"}
                onClick={() => choose(request)}
              >
                {request === disconnect && <Icon name="logout" size={16} />}
                {request.action}
              </button>
            </div>
          ))}
        </div>
      </div>
    </details>
  );
}
