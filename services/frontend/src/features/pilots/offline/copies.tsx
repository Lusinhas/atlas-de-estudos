import { useResource } from "@/application/data/browser/resource";
import { useOperation } from "@/application/data/controls";
import { Button, OperationNotice, Section } from "@/ui";
import { removeWithMotion } from "@/ui/feedback/exit";
import { storageSize } from "./format";

export function LocalCopies({ revision }: { revision: number }) {
  const { data: items, failed: error, refresh } = useResource(readCopies, revision);
  const operation = useOperation();

  async function remove(id: string) {
    const { removeOffline } = await import("@/application/data/offline");
    await removeOffline(id);
    refresh();
  }

  return (
    <Section title="Neste aparelho">
      {error ? (
        <>
          <p role="status">Não foi possível ler os arquivos deste aparelho.</p>
          <Button variant="light" onClick={refresh}>
            Tentar novamente
          </Button>
        </>
      ) : !items ? (
        <p role="status">Consultando os arquivos deste aparelho…</p>
      ) : (
        !items.length && <p>Você ainda não baixou um conjunto.</p>
      )}
      {items?.map((item) => (
        <article className="savedDownload" key={item.id}>
          <h3>{item.title}</h3>
          <p>
            {storageSize(item.bytes)} · Salvo em{" "}
            {new Date(item.savedAt).toLocaleDateString("pt-BR")}
          </p>
          <div className="actions">
            <a href={item.href} className="button">
              Abrir sem rede
            </a>
            <Button
              variant="light"
              disabled={operation.busy}
              onClick={(event) => {
                const card = event.currentTarget.closest("article");
                void operation.run(
                  () => removeWithMotion(card, () => remove(item.id)),
                  "Download removido.",
                );
              }}
            >
              Remover download
            </Button>
          </div>
        </article>
      ))}
      <OperationNotice message={operation.message} />
    </Section>
  );
}

async function readCopies() {
  const { listOffline, offlineHref } = await import("@/application/data/offline");
  const saved = await listOffline();

  return saved.map((item) => ({ ...item, href: offlineHref(item.id) }));
}
