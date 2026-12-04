import { Link } from "react-router";

import { Icon } from "@/ui";
import { deskPath, type SectionName, sections } from "../resources";
import { editorial } from "./areas";

const collections = ["lessons", "questions", "essays", "exams"] as const;
const tools = ["institutions", "assets", "transfer", "audit"] as const;

export function DeskDirectory() {
  return (
    <nav className="deskDirectory" aria-label="Áreas administrativas">
      <ul className="deskCollections" aria-label="Coleções editoriais">
        {collections.map((name) => (
          <Destination key={name} name={name} />
        ))}
      </ul>
      <section aria-labelledby="desk-tools">
        <h3 id="desk-tools">Ferramentas do acervo</h3>
        <ul className="deskTools">
          {tools.map((name) => (
            <Destination key={name} name={name} />
          ))}
        </ul>
      </section>
    </nav>
  );
}

function Destination({ name }: { name: Exclude<SectionName, "overview"> }) {
  const { icon, description } = editorial[name];
  const id = `desk-${name}`;

  return (
    <li>
      <Link
        to={deskPath(name)}
        data-destination={name}
        data-relief=""
        aria-labelledby={id}
        aria-describedby={`${id}-description`}
        viewTransition
      >
        <span className="deskMark" aria-hidden="true">
          <Icon name={icon} size={24} />
        </span>
        <span className="deskCaption">
          <strong id={id}>{sections[name][1]}</strong>
          <small id={`${id}-description`}>{description}</small>
        </span>
        <Icon name="arrow" size={18} />
      </Link>
    </li>
  );
}
