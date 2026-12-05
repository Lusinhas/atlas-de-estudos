import type { Device } from "~/features/notebook/database";

export const disconnect = {
  id: "local",
  title: "Desconectar este navegador?",
  description: "A sincronização deste aparelho será interrompida.",
  action: "Desconectar este aparelho",
};
export const erase = {
  id: "delete",
  title: "Excluir o cofre deste caderno?",
  description:
    "Os dados do cofre remoto serão excluídos e todos os aparelhos serão desconectados.",
  action: "Excluir cofre remoto",
};

export function detach(device: Device) {
  return {
    id: device.id,
    title: "Remover aparelho?",
    description: `O aparelho “${device.name}” sairá da lista. Quem tiver a frase de sincronização ainda poderá acessar o cofre e cadastrar um aparelho.`,
    action: "Remover aparelho",
  };
}
