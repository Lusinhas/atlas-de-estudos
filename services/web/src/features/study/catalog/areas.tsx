import { Link } from "react-router";
import { Section } from "../../../ui/styles";
import { areas } from "../ui";

export function AreaLinks({ selected }: { selected: string | null }) {
  return (
    <Section title="Explore por área">
      <div className="study-areas">
        {areas.map(({ value, label }) => (
          <Link
            key={value}
            className="study-area"
            data-area={value}
            aria-current={selected === value ? "true" : undefined}
            to={selected === value ? "/aulas" : `/aulas?area=${value}`}
          >
            <img
              src={`/art/sections/area-${value}.${artExtension(value)}`}
              alt=""
              loading="lazy"
            />
            {label}
          </Link>
        ))}
      </div>
    </Section>
  );
}

function artExtension(area: string) {
  return area === "humanas" || area === "linguagens" ? "png" : "webp";
}
