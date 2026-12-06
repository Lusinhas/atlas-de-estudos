import type { CDPSession } from "@playwright/test";

export function compositor(session: CDPSession) {
  const effects = new Map<string, { span: number; start: number }>();
  const pending = new Set<Promise<void>>();
  let current = 0;
  let armed = false;

  function observe(this: Element, name: string, span: number) {
    const root = this.getRootNode();
    if (!(root instanceof ShadowRoot)) {
      return false;
    }

    const pseudo = this.getAttribute("pseudo");
    const owner = pseudo ? root.host : this;
    window.atlasMotion?.watch(owner, pseudo ? `::${pseudo}` : "", name, span);
    return true;
  }

  async function discover(id: string, node: number, name: string, span: number) {
    const { object } = await session.send("DOM.resolveNode", { backendNodeId: node });
    if (!object.objectId) {
      return;
    }

    try {
      const { result } = await session.send("Runtime.callFunctionOn", {
        objectId: object.objectId,
        functionDeclaration: observe.toString(),
        arguments: [{ value: name }, { value: span }],
        returnByValue: true,
      });
      if (result.value === true) {
        effects.set(id, { span, start: current });
      }
    } finally {
      await session.send("Runtime.releaseObject", { objectId: object.objectId });
    }
  }

  session.on("Animation.animationStarted", ({ animation }) => {
    const source = animation.source;
    if (armed && source?.backendNodeId && source.duration > 0) {
      const registration = discover(
        animation.id,
        source.backendNodeId,
        animation.name,
        source.duration,
      ).catch(() => undefined);
      pending.add(registration);
      void registration.finally(() => pending.delete(registration));
    }
  });

  session.on("Animation.animationCanceled", ({ id }) => effects.delete(id));

  async function seek(time: number) {
    await Promise.all([...pending]);
    const groups = new Map<number, string[]>();
    for (const [id, { span, start }] of effects) {
      const at = Math.min(Math.max(0, span - 0.1), Math.max(0, time - start));
      groups.set(at, [...(groups.get(at) ?? []), id]);
    }

    await Promise.all(
      [...groups].map(([currentTime, animations]) =>
        session.send("Animation.seekAnimations", { animations, currentTime }),
      ),
    );

    current = time;
  }

  return {
    arm: () => {
      current = 0;
      effects.clear();
      armed = true;
    },
    seek,
  };
}
