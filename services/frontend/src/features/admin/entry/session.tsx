import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import { Page } from "../../../ui/styles";
import { AdminError, adminJson, fault, jsonBody } from "../client";
import { Login } from "./login";

type Session = { admin: { id: string; username: string }; expiresAt: string };

const Office = createContext<{ username: string; logout: () => Promise<void> } | null>(
  null,
);

export function useOffice() {
  const office = useContext(Office);

  if (!office) {
    throw new Error("Sessão editorial indisponível.");
  }

  return office;
}

export function AdminSession({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>();
  const [problem, setProblem] = useState("");

  useEffect(() => {
    const task = new AbortController();
    void adminJson<Session>("/me", { signal: task.signal }).then(
      setSession,
      (error) => {
        if (!task.signal.aborted) {
          if (!(error instanceof AdminError) || error.status !== 401) {
            setProblem(fault(error));
          }

          setSession(null);
        }
      },
    );
    return () => task.abort();
  }, []);

  async function logout() {
    await adminJson("/logout", { method: "POST" });
    setSession(null);
  }

  if (session === undefined) {
    return (
      <Page title="Área editorial">
        <p role="status">Conferindo sessão editorial…</p>
      </Page>
    );
  }

  if (!session) {
    return (
      <Login
        initialProblem={problem}
        onLogin={async (username, password) => {
          const next = await adminJson<Session>(
            "/login",
            jsonBody("POST", { username, password }),
          );
          setProblem("");
          setSession(next);
        }}
      />
    );
  }

  return (
    <Office.Provider value={{ username: session.admin.username, logout }}>
      {children}
    </Office.Provider>
  );
}
