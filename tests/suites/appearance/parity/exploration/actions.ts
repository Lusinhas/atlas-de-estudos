import type { Control } from "~/appearance/parity/discovery";
import type { Endpoint, Operation, Side, Step } from "./contract";

type Variant = { key: string; operation: Operation; value?: string[] };
type Choice = { value: string; label: string; selected: boolean; enabled: boolean };
const secret = /^(password|file|hidden)$/;
const mutation =
  /(?:apagar|excluir|limpar caderno|salvar|enviar|entregar|publicar|importar|adicionar|remover|confirmar conta|cadastr|desconectar|entrar|sair da conta|redefinir senha|sincronizar|gerar código|concluir:|marcar aula|criar conta)/i;

export function deferred(control: Control, mode: "public" | "disposable") {
  if (secret.test(control.type)) {
    return "entrada sensível exige dados de teste específicos";
  }

  const read =
    (control.tag === "a" && Boolean(control.destination)) ||
    /^get$/i.test(control.formMethod);

  if (
    mode === "public" &&
    ((control.formMethod && !/^get$/i.test(control.formMethod)) ||
      (!read && mutation.test(control.name)) ||
      /\/(?:api|conta|cadastro|entrar|verificar-email)(?:[/?#]|$)/.test(
        control.destination,
      ))
  ) {
    return "operação reservada à instalação descartável";
  }

  return "";
}

async function nativeOptions(control: Control) {
  return control.source.evaluate((node) => {
    if (!(node instanceof HTMLSelectElement)) {
      return null;
    }

    return {
      multiple: node.multiple,
      options: [...node.options].map(
        (option): Choice => ({
          value: option.value,
          label: option.label.trim(),
          selected: option.selected,
          enabled: !option.matches(":disabled"),
        }),
      ),
    };
  });
}

async function variants(control: Control, note: (message: string) => void) {
  const result: Variant[] = [];
  const behavior = await control.locator.evaluate((hit) => {
    const node = hit instanceof HTMLLabelElement ? (hit.control ?? hit) : hit;
    const css = getComputedStyle(hit);
    const rect = hit.getBoundingClientRect();
    const exposed = node.checkVisibility({ visibilityProperty: true });
    const fixed = css.position === "fixed";
    const right = fixed ? rect.right : rect.right + scrollX;
    const bottom = fixed ? rect.bottom : rect.bottom + scrollY;
    const pointer =
      css.pointerEvents !== "none" &&
      css.clipPath !== "inset(50%)" &&
      right > 0 &&
      bottom > 0 &&
      rect.width > 0 &&
      rect.height > 0;
    return {
      exposed,
      writable:
        node instanceof HTMLInputElement
          ? !node.readOnly &&
            [
              "text",
              "search",
              "email",
              "url",
              "tel",
              "number",
              "date",
              "time",
              "datetime-local",
              "month",
              "week",
            ].includes(node.type)
          : node instanceof HTMLTextAreaElement
            ? !node.readOnly
            : (node as HTMLElement).isContentEditable,
      unboundedNumber:
        (node instanceof HTMLInputElement &&
          node.type === "number" &&
          (!node.min || !node.max)) ||
        (node.getAttribute("role") === "spinbutton" &&
          (!node.hasAttribute("aria-valuemin") || !node.hasAttribute("aria-valuemax"))),
      keyboard:
        exposed &&
        ((node as HTMLElement).tabIndex >= 0 ||
          node.hasAttribute("tabindex") ||
          (node as HTMLElement).isContentEditable),
      hover: pointer && matchMedia("(hover: hover)").matches,
      pointer,
    };
  });
  const add = (operation: Operation, key = operation as string, value?: string[]) => {
    if (
      !behavior.keyboard &&
      ["focus", "key", "enter", "escape", "space"].includes(operation)
    ) {
      return;
    }

    result.push({ key, operation, value });
  };
  if (behavior.pointer) {
    add("click");
  } else if (behavior.keyboard) {
    add("focus");
  }

  if (behavior.unboundedNumber) {
    note(
      "campo numérico sem ambos os limites declarados; as setas podem criar novos estados",
    );
  }

  if (control.tag === "select" && behavior.exposed) {
    const field = await nativeOptions(control);
    if (!field) {
      note("select sem opções identificáveis");
    } else {
      const ordered = [...field.options.entries()].sort(
        ([, left], [, right]) => Number(left.selected) - Number(right.selected),
      );
      for (const [index, option] of ordered) {
        if (!option.enabled) {
          continue;
        }

        const selected = field.options.filter(
          (choice) => choice.selected && choice !== option,
        );
        if (!option.selected) {
          selected.push(option);
        }

        const occurrence = field.options
          .slice(0, index)
          .filter((other) => other.label === option.label).length;
        add(
          "select",
          `select:${option.label}:${occurrence}`,
          field.multiple ? selected.map((choice) => choice.value) : [option.value],
        );
      }
    }
  } else if (control.type === "range" || control.role === "slider") {
    for (const key of ["Home", "End", "ArrowLeft", "ArrowRight"]) {
      add("key", key, [key]);
    }

    const continuous = await control.source.evaluate(
      (node) => !(node instanceof HTMLInputElement) || node.step === "any",
    );
    if (continuous) {
      note(
        "intervalo contínuo; percursos discretos por teclado não esgotam os valores",
      );
    }
  } else if (behavior.writable && behavior.exposed) {
    note("entrada livre ou paramétrica; a fila usa valores representativos");
    const examples: Record<string, string> = {
      email: "aluno@example.invalid",
      url: "https://example.invalid/",
      tel: "12345",
      number: "1",
      date: "2026-01-15",
      time: "12:30",
      "datetime-local": "2026-01-15T12:30",
      month: "2026-01",
      week: "2026-W03",
    };
    add("fill", "preencher", [examples[control.type] ?? "Atlas"]);
    add("fill", "esvaziar", [""]);
    add("enter");
    add("escape");
  } else {
    add("enter");
    if (
      ["button", "checkbox", "switch", "radio", "tab"].includes(control.role) ||
      control.tag === "summary"
    ) {
      add("space");
    }
  }

  if (
    ["combobox", "tab", "menuitem", "listbox", "treeitem", "spinbutton"].includes(
      control.role,
    )
  ) {
    for (const key of [
      "ArrowDown",
      "ArrowUp",
      "ArrowLeft",
      "ArrowRight",
      "Home",
      "End",
    ]) {
      add("key", key, [key]);
    }
  }

  if (control.tag === "select") {
    add("escape");
  }

  if (behavior.keyboard) {
    add("focus");
    add("key", "Tab", ["Tab"]);
    add("key", "Shift+Tab", ["Shift+Tab"]);
  }

  if (behavior.hover) {
    add("hover");
  }

  return result;
}

export async function stepsFor(
  controls: Partial<Record<Side, Control>>,
  note: (reason: string) => void,
) {
  const steps = new Map<string, Step>();
  for (const side of ["reference", "candidate"] as const) {
    const control = controls[side];
    if (!control) {
      continue;
    }

    for (const variant of await variants(control, note)) {
      const step = steps.get(variant.key) ?? { operation: variant.operation };
      const endpoint: Endpoint = {
        key: control.key,
        tag: control.tag,
        type: control.type,
        frame: control.frame,
        context: control.context,
        state: control.state,
        role: control.role,
        name: control.name,
        destination: control.destination,
      };
      if (variant.value) {
        endpoint.value = variant.value;
      }
      step[side] = endpoint;
      steps.set(variant.key, step);
    }
  }

  return steps.values();
}

export async function canNavigate(control: Control, operation: Operation) {
  if (!["click", "enter", "space"].includes(operation)) {
    return false;
  }

  if (control.destination || control.formMethod?.toLowerCase() === "get") {
    return true;
  }

  if (operation !== "click") {
    return false;
  }

  return control.locator.evaluate((element) =>
    Array.from(
      element.querySelectorAll("a[href],button,input[type=submit],input[type=image]"),
    ).some((child) => {
      if (child instanceof HTMLAnchorElement) {
        return true;
      }

      const submit =
        child instanceof HTMLButtonElement || child instanceof HTMLInputElement;
      return (
        submit &&
        (child.type === "submit" || child.type === "image") &&
        !child.disabled &&
        child.form &&
        (child.getAttribute("formmethod") ?? child.form.method).toLowerCase() === "get"
      );
    }),
  );
}

export async function perform(
  control: Control,
  operation: Operation,
  data?: string[],
  observedNavigation = false,
) {
  const item = control.source;
  switch (operation) {
    case "key":
      return item.press(data?.[0] ?? "Enter", { timeout: 3000 });
    case "back":
      throw new Error("A volta usa o histórico da página.");
    case "click":
      return control.locator.click({ timeout: 3000, noWaitAfter: observedNavigation });
    case "focus":
      return item.focus({ timeout: 3000 });
    case "hover":
      return control.locator.hover({ timeout: 3000 });
    case "enter":
      return item.press("Enter", { timeout: 3000 });
    case "space":
      return item.press("Space", { timeout: 3000 });
    case "escape":
      return item.press("Escape", { timeout: 3000 });
    case "select":
      return item.selectOption(data ?? [], { timeout: 3000 });
    case "fill":
      return item.fill(data?.[0] ?? "", { timeout: 3000 });
  }
}
