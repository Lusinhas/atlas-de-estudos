import { useEffect, useState } from "react";
import { privateOwner, subscribePrivate } from "../../personal";

export function useOwner() {
  const [owner, setOwner] = useState<string>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let generation = 0;

    function update() {
      const turn = ++generation;
      void privateOwner().then(
        (next) => {
          if (turn === generation) {
            setOwner(next);
            setFailed(false);
          }
        },
        () => {
          if (turn === generation) {
            setOwner(undefined);
            setFailed(true);
          }
        },
      );
    }

    update();
    const unsubscribe = subscribePrivate(update);

    return () => {
      generation++;
      unsubscribe();
    };
  }, []);

  return { owner, failed };
}
