import { useEffect, useState } from "react";
import { Toast } from "~/ui/elements";

export function PasswordChanged() {
  const [message, notify] = useState("");

  useEffect(() => {
    const url = new URL(location.href);

    if (url.searchParams.get("senha") === "alterada") {
      url.searchParams.delete("senha");
      history.replaceState(history.state, "", url);
      notify("Senha alterada. Entre novamente com a nova senha.");
    }
  }, []);

  return <Toast message={message} dismiss={() => notify("")} />;
}
