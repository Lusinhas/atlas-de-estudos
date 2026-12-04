import { Link, useNavigation } from "react-router";
import { useRail } from "@/ui/navigation/rail";
import { Icon } from "@/ui/symbols";
import { type Availability, type Mode, modes } from "./views";

export function Modes({
  mode,
  views,
  href,
  unlocked = false,
}: {
  mode: Mode;
  views: Availability;
  href: string;
  unlocked?: boolean;
}) {
  const path = (key: Mode) => (key === "teoria" ? href : `${href}?modo=${key}`);
  const navigation = useNavigation();
  const destination = navigation.location;
  const pending =
    destination?.pathname === href ? href + destination.search : undefined;
  const rail = useRail(path(mode), pending);
  const label = (key: Mode) => (
    <span className="modeLabel">
      {key === "rapida" && !unlocked && <Icon name="lock" size={13} />}
      {modes[key]}
    </span>
  );
  const available = (Object.keys(modes) as Mode[]).filter(
    (key) => key !== "exemplos" || views[key].length > 0,
  );

  return (
    <nav className="lessonModes" aria-label="Partes da aula">
      <div className="modeRail" ref={rail} data-siblings="reader">
        {available.map((key) => (
          <Link
            key={key}
            to={path(key)}
            aria-current={key === mode ? "page" : undefined}
            title={
              key === "rapida" && !unlocked
                ? "Conclua a leitura e a verificação desta aula"
                : undefined
            }
            viewTransition
            preventScrollReset
          >
            {label(key)}
          </Link>
        ))}
        <div className="tabInk" aria-hidden="true" inert>
          <div className="tabMark">
            {available.map((key) => (
              <span key={key} className="modeMirror">
                {label(key)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
