import { type FormEvent, useState } from "react";
import { useRevalidator } from "react-router";

import { fault, mutate } from "../resources";

export function useAccount() {
  const [message, setMessage] = useState("");
  const validator = useRevalidator();

  async function logout() {
    try {
      await mutate("/logout", "POST");
      await validator.revalidate();
    } catch (error) {
      setMessage(fault(error));
    }
  }

  async function change(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);

    try {
      await mutate("/password", "POST", Object.fromEntries(values));
      form.reset();
      setMessage("Senha alterada.");
    } catch (error) {
      setMessage(fault(error));
    }
  }

  return { change, logout, message };
}
