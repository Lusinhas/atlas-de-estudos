import { NavLink, useLocation, useNavigation } from "react-router";
import { destinations, TabLabel, TabPaint, useRail } from "../tabs";
import { usePrefetch } from "./connection";

export function Menu() {
  const prefetch = usePrefetch();
  const { pathname } = useLocation();
  const navigation = useNavigation();
  const pending = navigation.location?.pathname;
  const rail = useRail(section(pathname), pending && section(pending));

  return (
    <nav className="menu" aria-label="Seções de estudo">
      <div className="wrap tabs">
        <div className="tabRail" ref={rail} data-siblings="sections">
          {destinations.map(([path, label, icon]) => (
            <NavLink
              key={path}
              viewTransition
              data-tab=""
              data-relief=""
              end={path === "/"}
              to={path}
              prefetch={
                prefetch && (path === "/aulas" || path === "/questoes")
                  ? "intent"
                  : "none"
              }
            >
              <TabLabel name={icon} label={label} />
              <TabPaint name={icon} label={label} />
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}

function section(pathname: string) {
  return `/${pathname.split("/")[1] ?? ""}`;
}
