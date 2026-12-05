import type { RouteObject } from "react-router";
import { OfflineReader } from "../reader";
import { OfflineShelf } from "../shelf";

export const offlineRoutes: RouteObject[] = [
  { path: "/caderno/sem-rede", element: <OfflineShelf /> },
  { path: "/caderno/sem-rede/leitor.html", element: <OfflineReader /> },
];
