import { createContext, useContext } from "react";
import { advanced } from "./fields";

export const ActiveFilters = createContext("");

export function FilterCount() {
  const names = useContext(ActiveFilters).split(" ");
  const count = advanced.filter((key) => names.includes(key)).length;

  return count > 0 ? <small>{count} em uso</small> : null;
}
