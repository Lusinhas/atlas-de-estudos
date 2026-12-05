import { useCallback, useEffect, useState } from "react";
import {
  listOffline,
  type OfflineItem,
  offlineHref,
  removeOffline,
} from "../../../application/data/offline/storage";
import { removeWithMotion } from "../../../ui/feedback/exit";

export function Library() {
  const [deleting, setDeleting] = useState(false);
  const [items, setItems] = useState<OfflineItem[]>([]);
  const [notice, setNotice] = useState("Consultando este aparelho…");

  const refresh = useCallback(async () => {
    const next = await listOffline();
    setItems(next);
    setNotice(next.length ? "" : "Ainda não há aulas baixadas neste aparelho.");
  }, []);

  useEffect(() => {
    void refresh().catch(() => setNotice("Não foi possível abrir a biblioteca local."));
  }, [refresh]);

  async function remove(id: string, button: HTMLButtonElement) {
    setDeleting(true);

    try {
      await removeWithMotion(button.closest("li"), async () => {
        await removeOffline(id);
        await refresh();
      });
    } catch {
      setNotice("Não foi possível excluir o conjunto.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section>
      <h1>Aulas baixadas</h1>
      <p role="status">
        <span key={notice}>{notice}</span>
      </p>
      <ul className="downloads">
        {items.map((item) => (
          <li key={item.id}>
            <a href={offlineHref(item.id)}>{item.title}</a>
            <button
              type="button"
              disabled={deleting}
              onClick={(event) => void remove(item.id, event.currentTarget)}
              aria-label={"Excluir " + item.title}
            >
              Excluir
            </button>
          </li>
        ))}
      </ul>
      <a href="/caderno/sem-rede">Gerenciar downloads quando estiver online</a>
    </section>
  );
}
