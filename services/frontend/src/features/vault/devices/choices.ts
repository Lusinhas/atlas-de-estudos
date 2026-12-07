import type { Device } from "~/features/notebook/database";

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

export function detach(device: Device) {
  return {
    id: device.id,
    title: "Remover aparelho?",
    description: `O aparelho “${device.name}” sairá da lista. Quem tiver a frase de sincronização ainda poderá acessar o cofre e cadastrar um aparelho.`,
    action: "Remover aparelho",
    hint: "",
  };
}
