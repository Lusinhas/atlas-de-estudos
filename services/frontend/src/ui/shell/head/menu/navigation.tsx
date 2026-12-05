import { NavLink, useLocation } from "react-router";
import { Brand } from "../../frame/brand";
import { Icon, type IconName } from "../../frame/icons";
import { Search } from "../lookup";

const tabs: [string, string, IconName][] = [
  ["/", "Início", "home"],
  ["/aulas", "Aulas", "book"],
  ["/questoes", "Questões", "question"],
  ["/redacoes", "Redações", "pencil"],
  ["/provas", "Provas", "exam"],
  ["/treinos", "Treinos", "track"],
];

const utilities: [string, string, IconName][] = [
  ["/caderno", "Meu caderno", "notebook"],
  ["/sincronizar", "Sincronizar aparelhos", "sync"],
  ["/admin", "Área editorial", "pencil"],
];

export function Header() {
  const { key } = useLocation();

  return (
    <header className="atlas-header">
      <div className="atlas-container atlas-header-row">
        <Brand />
        <Search key={key} />
        <nav className="atlas-tools" aria-label="Meu espaço">
          {utilities.map(([to, label, icon]) => (
            <NavLink key={to} to={to} aria-label={label} data-tool={icon}>
              <Icon name={icon} size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
      <nav className="atlas-tabs" aria-label="Seções de estudo">
        <div className="atlas-container atlas-tabs-row">
          {tabs.map(([to, label, icon]) => (
            <NavLink key={to} to={to} end={to === "/"} title={label}>
              <Icon name={icon} size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}
