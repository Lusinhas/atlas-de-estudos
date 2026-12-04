import type { ReactNode } from "react";
import { useLocation } from "react-router";
import type { ContentAsset } from "../material/media/assets";
import { Breadcrumb } from "../navigation";
import { Art } from "./picture";

type PageProps = {
  title: string;
  description?: ReactNode;
  art?: string;
  cover?: ContentAsset | null;
  action?: ReactNode;
  back?: [string, string];
  children?: ReactNode;
  catalog?: boolean;
};

const pages: Record<string, [string, string]> = {
  aulas: ["Biblioteca", "section/library"],
  questoes: ["Questões", "section/questions"],
  provas: ["Provas", "section/exams"],
  redacoes: ["Redações", "section/writing"],
  treinos: ["Treinos", "section/tracks"],
  caderno: ["Meu caderno", "section/notebook"],
  sincronizar: ["Sincronização", "section/sync"],
  busca: ["Busca", "section/search"],
  admin: ["Administração", "writing"],
};

export function Page({
  title,
  description,
  art,
  cover,
  back,
  action,
  children,
  catalog,
}: PageProps) {
  const { pathname } = useLocation();
  const channel = pathname.split("/")[1] ?? "";
  const section = pages[channel];
  const deep = pathname.split("/").filter(Boolean).length > 1;
  const illustration = art ?? (deep ? undefined : section?.[1]);
  const compact = (deep && !catalog) || !illustration;

  return (
    <div
      className="page wrap"
      data-public={channel === "admin" ? undefined : true}
      data-channel={channel}
    >
      <Breadcrumb
        steps={[["/", "Início"], back ?? [undefined, section?.[0] ?? title]]}
      />
      <header className={compact ? "mast compact" : "mast"} data-catalog={catalog}>
        <div className="mastCopy">
          <h1>{title}</h1>
          {description && <p>{description}</p>}
          {action && <div className="mastAction">{action}</div>}
        </div>
        {illustration && (
          <div className="mastArt">
            <Art name={illustration} cover={cover} eager={channel !== "admin"} />
          </div>
        )}
      </header>
      <div className="pageBody">{children}</div>
    </div>
  );
}
