import { useEffect, useRef, useState } from "react";

export function useFresh(stamp: string) {
  const first = useRef(stamp);
  const [fresh, setFresh] = useState(false);

  useEffect(() => {
    if (stamp !== first.current) {
      first.current = stamp;
      setFresh(true);
    }
  }, [stamp]);

  useEffect(() => {
    if (!fresh) {
      return;
    }

    const timer = setTimeout(() => setFresh(false), 1200);

    return () => clearTimeout(timer);
  }, [fresh]);

  return fresh;
}
