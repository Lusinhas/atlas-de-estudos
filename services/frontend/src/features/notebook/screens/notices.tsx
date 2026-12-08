import { useEffect, useState } from "react";
import { Toast } from "~/ui/elements";

const moved = "sincronizacao";

export function Arrival() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    const url = new URL(location.href);

    if (url.searchParams.get("aviso") === moved) {
      url.searchParams.delete("aviso");
      history.replaceState(history.state, "", url);
      setMessage("A sincronização agora acontece pela sua conta.");
    }
  }, []);

  return <Toast message={message} tone="info" dismiss={() => setMessage("")} />;
}
