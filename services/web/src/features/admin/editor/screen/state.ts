import { type FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { AdminError, adminJson, fault, jsonBody } from "../../client";
import { type EditorialRecord, type EditorSection, fields, payload } from "../data";

export function useEditorial(section: EditorSection, path: string, id?: string) {
  const navigate = useNavigate();
  const endpoint = id ? `${path}/${encodeURIComponent(id)}` : path;
  const schema = fields[section];
  const [record, setRecord] = useState<EditorialRecord>();
  const [revision, useRevision] = useState<string>();
  const [remote, setRemote] = useState<EditorialRecord>();
  const [conflict, setConflict] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();

  useEffect(() => {
    if (!id) {
      return;
    }
    const task = new AbortController();
    void adminJson<EditorialRecord>(endpoint, { signal: task.signal }).then(
      (current) => {
        if (!task.signal.aborted) {
          setRecord(current);
        }
      },
      (error) => {
        if (!task.signal.aborted) {
          setNotice({ text: fault(error), error: true });
        }
      },
    );
    return () => task.abort();
  }, [id, endpoint]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setNotice(undefined);

    try {
      const checked = payload(data, schema, record);
      if (!Object.keys(checked).length) {
        throw new Error("Nenhum campo foi alterado.");
      }
      const expected = revision ?? record?.revision;
      if (id && !expected) {
        throw new Error("O registro não tem revisão para edição.");
      }
      const body = id ? { ...checked, revision: expected } : checked;
      const saved = await adminJson<EditorialRecord>(
        endpoint,
        jsonBody(id ? "PUT" : "POST", body),
      );

      if (id) {
        setRecord(saved);
        useRevision(undefined);
        setConflict(false);
        setRemote(undefined);
        setNotice({ text: "Registro salvo." });
      } else {
        navigate(`/admin/${section}/${encodeURIComponent(saved.id)}`);
      }
    } catch (error) {
      if (error instanceof AdminError && error.status === 409) {
        useRevision(undefined);
        setRemote(undefined);
        setConflict(true);
      } else {
        setNotice({ text: fault(error), error: true });
      }
    } finally {
      setBusy(false);
    }
  }

  async function consult() {
    try {
      setRemote(await adminJson<EditorialRecord>(endpoint));
    } catch (error) {
      setNotice({ text: fault(error), error: true });
    }
  }

  function accept() {
    if (!remote?.revision) {
      return;
    }
    useRevision(remote.revision);
    setConflict(false);
    setNotice({ text: "Versão atual adotada. Revise seu rascunho antes de salvar." });
  }

  return { record, remote, conflict, busy, notice, schema, save, consult, accept };
}
