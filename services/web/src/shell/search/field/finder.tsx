import { useLocation } from "react-router";

import { SearchForm } from "./form";

export function Finder() {
  const location = useLocation();
  const value = new URLSearchParams(location.search).get("busca");
  const initial = location.pathname === "/busca" ? (value ?? "") : "";

  return <SearchForm key={location.key} initial={initial} />;
}
