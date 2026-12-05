import { useEffect, useState } from "react";
import { currentProfile, disconnectProfile, type Profile } from "../../state";
import { phraseKeys } from "../cipher";
import { connect, syncNotebook } from "../engine";
import { type Vault, vaultStatus } from "../transport";

export function useSync() {
  const [profile, setProfile] = useState<Profile | null>();
  const [vault, setVault] = useState<Vault>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();

  useEffect(() => {
    let active = true;
    void currentProfile()
      .then(async (current) => {
        if (!active) {
          return;
        }
        setProfile(current ?? null);

        if (current) {
          const status = await vaultStatus(await phraseKeys(current.phrase));

          if (active) {
            setVault(status);
          }
        }
      })
      .catch(() => {
        if (active) {
          setProfile((current) => current ?? null);
          setNotice({
            text: "Não foi possível consultar o cofre neste momento.",
            error: true,
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function run(task: () => Promise<string>) {
    setBusy(true);
    setNotice(undefined);

    try {
      setNotice({ text: await task() });
    } catch (error) {
      setNotice({
        text: error instanceof Error ? error.message : "Não foi possível sincronizar.",
        error: true,
      });
    } finally {
      setBusy(false);
    }
  }

  async function attach(name: string, phrase?: string) {
    await run(async () => {
      const next = await connect(name, phrase);
      setProfile(next);
      setVault(undefined);
      return phrase
        ? "Aparelho conectado. Sincronize para consultar os registros."
        : "Cofre criado. Mostre a frase e guarde uma cópia em local seguro.";
    });
  }

  async function transmit() {
    if (!profile) {
      return;
    }

    await run(async () => {
      setVault(await syncNotebook(profile));
      setProfile((await currentProfile()) ?? null);
      return "Caderno sincronizado.";
    });
  }

  async function detach() {
    await run(async () => {
      await disconnectProfile();
      setProfile(null);
      setVault(undefined);
      return "Caderno desconectado neste navegador.";
    });
  }

  return { profile, vault, busy, notice, attach, transmit, detach };
}
