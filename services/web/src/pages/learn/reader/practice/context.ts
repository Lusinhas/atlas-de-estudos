import { createContext } from "react";

export const PracticeBook = createContext<{
  id: string;
  title: string;
  href: string;
} | null>(null);
