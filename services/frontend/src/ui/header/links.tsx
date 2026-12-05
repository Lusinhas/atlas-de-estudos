import { Icon } from "~/ui/elements";

const sections = [
  ["/", "Início", "home"],
  ["/aulas", "Aulas", "lesson"],
  ["/questoes", "Questões", "question"],
  ["/redacoes", "Redações", "edit"],
  ["/provas", "Provas", "exam"],
  ["/treinos", "Treinos", "track"],
];
const personal = [
  ["/caderno", "Meu caderno", "notebook"],
  ["/sincronizar", "Sincronizar aparelhos", "devices"],
  ["/admin", "Área editorial", "edit"],
];

export function Links({ path, tools = false }: { path: string; tools?: boolean }) {
  return (tools ? personal : sections).map(([href, label, icon]) => {
    const active = path === href || path.startsWith(`${href}/`);
    return (
      <a
        href={href}
        key={href}
        aria-label={label}
        className={icon}
        aria-current={active ? "page" : undefined}
      >
        <Icon name={icon} size={tools ? 18 : 16} />
        <span>{label}</span>
      </a>
    );
  });
}
