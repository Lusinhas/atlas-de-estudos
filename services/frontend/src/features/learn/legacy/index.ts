import { type LoaderFunctionArgs, redirect } from "react-router";
import { canonicalReading } from "@/application/data/navigation/reading";

export { default } from "./screen";

export function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);

  throw redirect(canonicalReading(url.pathname) + url.search + url.hash, 308);
}

export function clientLoader() {
  return null;
}
