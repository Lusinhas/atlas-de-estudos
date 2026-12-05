import { Outlet, type RouteObject } from "react-router";
import { Transfer } from "../archive";
import { Overview, QuestionHints } from "../catalog";
import { Editor } from "../editor";
import { AdminSession } from "../entry";
import { Catalog } from "../listing";
import { Assets } from "../media";
import "./layout.css";

export const adminRoutes: RouteObject[] = [
  {
    path: "admin",
    element: (
      <AdminSession>
        <Outlet />
      </AdminSession>
    ),
    children: [
      { index: true, element: <Overview /> },
      { path: "login", element: <Overview /> },
      { path: "transferir", element: <Transfer /> },
      { path: "arquivos", element: <Assets /> },
      { path: "questoes/:id/pistas", element: <QuestionHints /> },
      { path: ":section/novo", element: <Editor /> },
      { path: ":section/:id", element: <Editor /> },
      { path: ":section", element: <Catalog /> },
    ],
  },
];
