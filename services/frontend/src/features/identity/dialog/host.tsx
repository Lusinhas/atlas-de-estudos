import {
  type SyntheticEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import { closeModal } from "~/features/identity/controls";
import { IdentityFrame } from "~/features/identity/layout/status";
import { type Step, withStep } from "~/features/identity/links";
import { read, type StudentSession, session } from "~/features/identity/session";
import { Icon } from "~/ui/elements";
import { useContentSize } from "~/ui/motion";
import { Steps, Waiting } from "./steps";

interface AccessProps {
  step?: Step;
  dismiss: () => void;
  closed: () => void;
}

type Loaded = StudentSession | "failed" | undefined;

export function mount() {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  let opener: Element | null | undefined;

  function render(step: Step | undefined, from?: Element | null) {
    opener = step ? (opener ?? from) : opener;
    root.render(<Access step={step} dismiss={dismiss} closed={restore} />);
  }

  function dismiss() {
    if (history.state?.access) {
      history.back();
      return;
    }

    history.replaceState(history.state, "", withStep(new URL(location.href)));
    render(undefined);
  }

  function restore() {
    reachable(opener)?.focus({ preventScroll: true });
    opener = undefined;
  }

  return render;
}

function reachable(element: Element | null | undefined) {
  if (!(element instanceof HTMLElement) || !element.isConnected) {
    return undefined;
  }

  const popover = element.closest<HTMLElement>("[popover]");

  if (!popover || popover.matches(":popover-open")) {
    return element;
  }

  const invokers = document.querySelectorAll<HTMLElement>(
    `[popovertarget="${CSS.escape(popover.id)}"]`,
  );

  return [...invokers].find((invoker) => invoker.getClientRects().length > 0);
}

function Access({ step, dismiss, closed }: AccessProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [last, setLast] = useState(step);
  const shown = step ?? last;
  const state = useSession();
  const body = useContentSize<HTMLDivElement>();
  useModal(dialog, step, setLast);
  useBackdrop(dialog, dismiss);
  useFirstField(dialog, step, state);

  function ended() {
    if (dialog.current?.open) {
      return;
    }

    if (step) {
      dismiss();
    }

    closed();
  }

  return (
    <dialog
      ref={dialog}
      className="access-dialog"
      aria-labelledby="access-title"
      aria-modal="true"
      onCancel={(event) => leave(event, dismiss)}
      onClose={ended}
    >
      <button
        type="button"
        className="button quiet square access-close"
        aria-label="Fechar"
        onClick={(event) => leave(event, dismiss)}
      >
        <Icon name="close" size={16} />
      </button>
      <div ref={body}>
        <IdentityFrame.Provider value="dialog">
          <Content step={shown} state={state} />
        </IdentityFrame.Provider>
      </div>
    </dialog>
  );
}

function Content({ step, state }: { step?: Step; state: Loaded }) {
  if (state === "failed") {
    return (
      <div className="identity-card access-panel">
        <h2 id="access-title" tabIndex={-1}>
          Acesso indisponível
        </h2>
        <p className="identity-lead" role="alert">
          Não foi possível abrir o acesso agora. Recarregue a página e tente de novo.
        </p>
      </div>
    );
  }

  return step && state ? <Steps step={step} session={state} /> : <Waiting />;
}

function leave(event: SyntheticEvent, dismiss: () => void) {
  const dialog = (event.currentTarget as Element).closest("dialog");
  event.preventDefault();

  if (document.activeElement?.closest(".toast")) {
    return;
  }

  if (!dialog?.querySelector("form[aria-busy='true']")) {
    dismiss();
  }
}

function useModal(
  dialog: { current: HTMLDialogElement | null },
  step: Step | undefined,
  show: (step: Step) => void,
) {
  useLayoutEffect(() => {
    const node = dialog.current;

    if (step) {
      show(step);
    }

    if (node && step && !node.open) {
      node.showModal();
    } else if (node && !step && node.open) {
      return closeModal(node);
    }
  }, [dialog, step, show]);
}

function useBackdrop(
  dialog: { current: HTMLDialogElement | null },
  dismiss: () => void,
) {
  useEffect(() => {
    const node = dialog.current;

    function outside(event: MouseEvent) {
      if (event.target === node && !node?.querySelector("form[aria-busy='true']")) {
        dismiss();
      }
    }

    node?.addEventListener("click", outside);

    return () => node?.removeEventListener("click", outside);
  }, [dialog, dismiss]);
}

function useSession() {
  const [state, setState] = useState<Loaded>();

  useEffect(() => {
    read<unknown>("session")
      .then((value) => setState(session(value)))
      .catch(() => setState("failed"));
  }, []);

  return state;
}

function useFirstField(
  dialog: { current: HTMLDialogElement | null },
  step: Step | undefined,
  state: Loaded,
) {
  useEffect(() => {
    const node = dialog.current;

    if (!node?.open || !step || !state) {
      return;
    }

    if (focusFirst(node)) {
      return;
    }

    const arrival = new MutationObserver(() => {
      if (focusFirst(node)) {
        arrival.disconnect();
      }
    });
    arrival.observe(node, { childList: true, subtree: true });

    return () => arrival.disconnect();
  }, [dialog, step, state]);
}

function focusFirst(node: HTMLDialogElement) {
  const target =
    node.querySelector<HTMLElement>(
      ".identity-content input:not([type='hidden'], [type='checkbox'])",
    ) ?? node.querySelector<HTMLElement>("#access-title");

  target?.focus({ preventScroll: true });

  return !!target;
}
