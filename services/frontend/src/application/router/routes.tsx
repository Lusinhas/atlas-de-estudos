import { useEffect } from "react";
import {
  Link,
  matchRoutes,
  type RouteObject,
  useLocation,
  useRoutes,
} from "react-router";
import {
  adminRoutes,
  Home,
  offlineRoutes,
  personalRoutes,
  Simulation,
  studyRoutes,
} from "../../features";
import { Shell } from "../../ui/shell";
import { Page } from "../../ui/styles";

const routes: RouteObject[] = [
  { path: "/simulados", element: <Simulation /> },
  { path: "/", element: <Home /> },
  ...studyRoutes,
  ...personalRoutes,
  ...offlineRoutes,
  ...adminRoutes,
];

const sections: Readonly<Record<string, string>> = {
  aulas: "Aulas",
  questoes: "Questões",
  provas: "Provas",
  redacoes: "Redações",
  treinos: "Treinos",
  busca: "Busca",
  simulados: "Simulado por banca",
  caderno: "Meu caderno",
  sincronizar: "Sincronizar aparelhos",
  admin: "Área editorial",
};

export function pageTitle(pathname: string) {
  if (pathname === "/") {
    return "Atlas de Estudos · Aulas, questões e provas de vestibular";
  }
  return (
    (sections[pathname.split("/")[1] ?? ""] ?? "Página não encontrada") +
    " · Atlas de Estudos"
  );
}

export function recognizes(pathname: string) {
  return matchRoutes(routes, pathname) !== null;
}

function Missing() {
  return (
    <Page title="Página não encontrada" description="O endereço pode ter mudado.">
      <Link to="/">Voltar ao início</Link>
    </Page>
  );
}

const pages = [...routes, { path: "*", element: <Missing /> }];

export function App() {
  const { pathname } = useLocation();
  const page = useRoutes(pages);

  useEffect(() => {
    document.title = pageTitle(pathname);
  }, [pathname]);

  return <Shell>{page}</Shell>;
}
