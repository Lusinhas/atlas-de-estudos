import { type RefObject, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Card } from "./card";
import { type Notice, type ToastProps, useNotice } from "./notice";
import { useStack } from "./stack";

export function Toast(props: ToastProps) {
  const { notice, leaving, close, finish } = useNotice(props);
  const { origin, host } = useStack(notice !== null);

  if (!notice) {
    return null;
  }

  return (
    <>
      <Announcement notice={notice} leaving={leaving} origin={origin} />
      {host &&
        createPortal(
          <Card notice={notice} leaving={leaving} close={close} finish={finish} />,
          host,
        )}
    </>
  );
}

function Announcement({
  notice,
  leaving,
  origin,
}: {
  notice: Notice;
  leaving: boolean;
  origin: RefObject<HTMLSpanElement | null>;
}) {
  const [announced, setAnnounced] = useState<Notice | null>(null);

  useEffect(() => {
    if (leaving) {
      setAnnounced(null);
      return;
    }

    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setAnnounced(notice));
    });

    return () => cancelAnimationFrame(frame);
  }, [notice, leaving]);

  return (
    <span
      ref={origin}
      className="toast-announcement"
      role={leaving ? undefined : notice.tone === "error" ? "alert" : "status"}
      aria-atomic="true"
    >
      {!leaving && announced === notice ? notice.message : ""}
    </span>
  );
}
