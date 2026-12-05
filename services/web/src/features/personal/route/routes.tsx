import type { RouteObject } from "react-router";
import { ErrorNotebook, Notebook, ReviewNotebook } from "../notebook";
import { Sync } from "../sync";
import "./layout.css";
import "./mobile.css";

export const personalRoutes: RouteObject[] = [
  { path: "caderno", element: <Notebook /> },
  { path: "caderno/erros", element: <ErrorNotebook /> },
  { path: "caderno/revisao", element: <ReviewNotebook /> },
  { path: "sincronizar", element: <Sync /> },
];
