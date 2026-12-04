import { Link, useNavigation } from "react-router";

import { Icon } from "@/ui";
import { useRail } from "@/ui/navigation/rail";
import { deskPath, type SectionName, sections } from "../resources";
import { editorial } from "./areas";
import { DeskDirectory } from "./directory";

export function DeskMenu({ section }: { section: SectionName }) {
  if (section === "overview") {
    return <DeskDirectory />;
  }

  return <DeskTabs section={section} />;
}

function DeskTabs({ section }: { section: SectionName }) {
  const navigation = useNavigation();
  const rail = useRail(deskPath(section), navigation.location?.pathname);
  const names = Object.keys(sections) as SectionName[];

  return (
    <nav
      ref={rail}
      data-siblings="desk"
      className="deskTabs"
      aria-label="Áreas administrativas"
    >
      {names.map((name) => (
        <Link
          data-tab=""
          data-relief=""
          to={deskPath(name)}
          viewTransition
          key={name}
          aria-current={name === section ? "page" : undefined}
        >
          <span className="deskIcon">
            <Icon name={editorial[name].icon} size={18} />
          </span>
          <span>
            <strong>{sections[name][1]}</strong>
          </span>
        </Link>
      ))}
    </nav>
  );
}
