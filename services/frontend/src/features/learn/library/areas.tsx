import { areas } from "@/application/data";
import { FilterLink } from "@/application/data/controls";
import { Art, Icon, Section } from "@/ui";

export function AreaFilters() {
  return (
    <Section title="Explore por área">
      <nav aria-label="Filtrar aulas por área" className="areaFilters">
        {Object.entries(areas).map(([key, title]) => (
          <FilterLink key={key} name="area" value={key} className={`areaCard ${key}`}>
            <span className="areaArt">
              <Art name={key} />
            </span>
            <strong>{title}</strong>
            <span className="areaIndicator" aria-hidden="true">
              <Icon name="arrow" size={16} />
              <Icon name="check" size={16} />
            </span>
          </FilterLink>
        ))}
      </nav>
    </Section>
  );
}
