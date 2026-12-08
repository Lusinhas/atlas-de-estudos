import { useEffect, useState } from "react";

export type Session = "student" | "staff" | "none";

export function sessionOf(student?: { id?: string; editorial?: boolean }): Session {
  if (!student?.id) {
    return "none";
  }

  return student.editorial ? "staff" : "student";
}

export function signedIn(root: HTMLElement = document.documentElement) {
  return root.dataset.session === "student" || root.dataset.session === "staff";
}

export function useSession(): Session {
  const [session, setSession] = useState<Session>("none");

  useEffect(() => {
    const read = () => {
      const value = document.documentElement.dataset.session;
      setSession(value === "student" || value === "staff" ? value : "none");
    };

    read();
    window.addEventListener("atlas-session", read);

    return () => window.removeEventListener("atlas-session", read);
  }, []);

  return session;
}
