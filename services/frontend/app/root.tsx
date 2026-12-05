import type { ReactNode } from "react";
import {
  Links,
  type LoaderFunctionArgs,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useRouteLoaderData,
} from "react-router";
import { NotebookRuntime } from "@/application/data/notebook/runtime";

import { editorSession } from "@/features/editor/access/session";
import { Problem } from "@/features/missing/error";
import { Footer, Header, Viewport } from "@/ui/shell";
import "@/ui/theme";

import { nonceContext } from "./index";

export { readingShellRevalidation as shouldRevalidate } from "@/application/data/navigation/directory";

export async function loader({ request, context }: LoaderFunctionArgs) {
  const session = await editorSession(request, context).catch((error: unknown) => {
    if (error instanceof Response) {
      return null;
    }

    throw error;
  });

  return { editor: Boolean(session), nonce: context.get(nonceContext) };
}

export function Layout({ children }: { children: ReactNode }) {
  const data = useRouteLoaderData<typeof loader>("root");

  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <meta name="theme-color" content="#243caa" />
        <link rel="icon" href="/atlas.svg" />
        <link
          rel="preload"
          href="/fonts/incisa/latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <Meta />
        <Links />
      </head>
      <body>
        <a href="#conteudo" className="skip">
          Ir para o conteúdo
        </a>
        <Header />
        <Viewport>{children}</Viewport>
        <Footer />
        <ScrollRestoration nonce={data?.nonce} />
        <Scripts nonce={data?.nonce} />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <>
      <NotebookRuntime />
      <Outlet />
    </>
  );
}

export const ErrorBoundary = Problem;
