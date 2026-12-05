import type { InstitutionOption } from "@/application/data";
import { count } from "@/application/data";
import { FilterLink } from "@/application/data/controls";
import { Icon } from "@/ui";

export function Boards({ items }: { items: InstitutionOption[] }) {
  return (
    <section className="boardShelf" aria-labelledby="exam-boards">
      <header>
        <span className="boardIcon">
          <Icon name="exam" size={23} />
        </span>
        <div>
          <h2 id="exam-boards">Escolha uma instituição</h2>
          <p>{count(items.length, "banca no acervo", "bancas no acervo")}</p>
        </div>
      </header>
      <nav aria-labelledby="exam-boards">
        {items.map((item) => (
          <FilterLink key={item.slug} name="instituicoes" value={item.slug}>
            {item.shortName}
            <span className="boardDot" aria-hidden="true">
              <Icon name="check" size={12} />
            </span>
          </FilterLink>
        ))}
      </nav>
    </section>
  );
}
