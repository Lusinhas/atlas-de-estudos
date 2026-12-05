import { Navigate, useLocation } from "react-router";
import { canonicalReading } from "@/application/data/navigation/reading";

export default function LegacyReading() {
  const destination = readingDestination(useLocation());

  return <Navigate replace to={destination} />;
}

type Address = Pick<ReturnType<typeof useLocation>, "pathname" | "search" | "hash">;

export function readingDestination({ pathname, search, hash }: Address) {
  return { pathname: canonicalReading(pathname), search, hash };
}
