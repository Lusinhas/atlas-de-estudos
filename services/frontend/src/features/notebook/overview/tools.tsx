import { AtlasIcon, Icon } from "~/ui/elements";

const tools = [
  ["/caderno/revisao", "Revisão espaçada", "history"],
  ["/caderno/erros", "Caderno de erros", "error"],
  ["/caderno/sem-rede", "Estudar sem rede", "download"],
  ["/sincronizar", "Sincronizar aparelhos", "devices"],
] as const;

export function Tools() {
  return (
    <nav className="list nb-tools" aria-label="Ferramentas do caderno">
      {tools.map(([href, label, icon]) => (
        <a className="list-row" href={href} key={href}>
          <AtlasIcon name={icon} size={18} />
          {label}
          <Icon name="next" size={16} />
        </a>
      ))}
    </nav>
  );
}
