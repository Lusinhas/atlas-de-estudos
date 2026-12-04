import { renderToStaticMarkup } from "react-dom/server";
import {
  createStaticHandler,
  createStaticRouter,
  type RouteObject,
  StaticRouterProvider,
} from "react-router";

export async function renderRoute(
  route: RouteObject,
  pathname: string,
  init?: RequestInit,
) {
  const handler = createStaticHandler([route]);
  const result = await handler.query(
    new Request(`https://atlas.test${pathname}`, init),
  );

  if (result instanceof Response) {
    throw result;
  }

  const router = createStaticRouter(handler.dataRoutes, result);

  return renderToStaticMarkup(
    <StaticRouterProvider router={router} context={result} hydrate={false} />,
  );
}
