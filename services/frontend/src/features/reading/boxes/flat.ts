import { createContext, useContext } from "react";

export const FlatContext = createContext(false);

export function useFlat() {
  return useContext(FlatContext);
}
