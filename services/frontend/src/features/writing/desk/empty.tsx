import { Icon } from "@/ui";

export function EmptyShelf({
  published,
  remaining,
}: {
  published: number;
  remaining: string;
}) {
  return (
    <p className="shelfNotice" role="status">
      <Icon name={published ? "search" : "book"} />
      {published
        ? "Nenhum resultado nesta seleção. Ajuste a busca ou limpe os filtros."
        : remaining}
    </p>
  );
}
