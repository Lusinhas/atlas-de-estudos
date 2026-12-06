import type { Locator, Page } from "@playwright/test";

type Capture = (name: string, trace?: unknown, target?: Locator) => Promise<void>;

async function measure(page: Page, selector: string, action: () => Promise<void>) {
  const recording = page.evaluate((selector) => {
    type Frame = { at: number; sizes: number[]; animations: string[] };
    const frames: Frame[] = [];
    const observed = new Set<Animation>();
    const effects: unknown[] = [];
    const start = performance.now();

    return new Promise<{ frames: Frame[]; effects: unknown[] }>((resolve) => {
      const sample = () => {
        const at = Math.round(performance.now() - start);
        const targets = [...document.querySelectorAll(selector)];
        const animations = new Set(
          targets.flatMap((target) => target.getAnimations({ subtree: true })),
        );

        for (const animation of animations) {
          const effect = animation.effect;

          if (observed.has(animation) || !(effect instanceof KeyframeEffect)) {
            continue;
          }

          observed.add(animation);
          const { delay, duration, easing } = effect.getTiming();
          effects.push({
            target: effect.target?.localName,
            pseudo: effect.pseudoElement,
            delay,
            duration,
            easing,
            keyframes: effect.getKeyframes(),
          });
        }

        frames.push({
          at,
          sizes: targets.map(
            (target) => Math.round(target.getBoundingClientRect().height * 10) / 10,
          ),
          animations: [...animations].map((animation) => animation.playState),
        });

        if (at >= 900) {
          resolve({ frames, effects });
        } else {
          requestAnimationFrame(sample);
        }
      };

      sample();
    });
  }, selector);

  const [trace] = await Promise.all([recording, action()]);

  return trace;
}

export async function disclosure(
  page: Page,
  summary: Locator,
  name: string,
  capture: Capture,
) {
  const details = summary.locator("..");
  const expanded = (await details.getAttribute("open")) !== null;

  for (const open of [!expanded, expanded]) {
    const trace = await measure(
      page,
      "main details[open], main details:focus-within",
      () => summary.press("Space"),
    );
    const opened = (await details.getAttribute("open")) !== null;
    if (opened !== open) {
      throw new Error(`O painel ${name} deveria estar ${open ? "aberto" : "fechado"}.`);
    }

    await capture(`${name}-${open ? "aberto" : "fechado"}`, trace, details);
  }
}

export async function account(page: Page, capture: Capture) {
  const panels = [
    ["Nome de usuário", "usuario"],
    ["Alterar senha", "senha"],
  ];
  const methods = [
    ["Cadastrar passkey", "passkey"],
    ["Configurar aplicativo autenticador", "autenticador"],
  ];

  for (const [label, name] of panels) {
    const summary = page.locator("main summary").filter({ hasText: label }).first();
    await disclosure(page, summary, name, capture);
  }

  for (const [label, name] of methods) {
    const opener = page.getByRole("button", { name: label, exact: true });
    const dialog = page.getByRole("dialog");
    const opening = await measure(page, "dialog, [role=dialog]", async () => {
      await opener.press("Enter");
      await dialog.waitFor();
    });

    await capture(`${name}-aberto`, opening, dialog);
    const closing = await measure(page, "dialog, [role=dialog]", async () => {
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
    });

    await capture(`${name}-fechado`, closing);
  }
}

export async function answers(page: Page, capture: Capture) {
  const choices = page.locator("main label:has(input[name=alternativa])");
  const selected = "main label:has(input[name=alternativa])";
  const form = "main .pr-answer, main form:has(input[name=alternativa])";
  const submit = page.getByRole("button", {
    name: /registrar resposta|atualizar resposta/i,
  });

  for (const [index, outcome] of ["incorreta", "correta"].entries()) {
    const choice = choices.nth(index);
    const trace = await measure(page, selected, () => choice.click());
    if (!(await choice.locator("input").isChecked())) {
      throw new Error(`A alternativa ${index + 1} deveria estar selecionada.`);
    }

    await capture(`alternativa-${index + 1}`, trace, choice);
    const response = await measure(page, `${form}, ${selected}`, async () => {
      await submit.click();
      const text =
        index === 0 ? /^Resposta incorreta$/ : /^(Resposta correta|Você acertou!)$/;
      await page.getByText(text).first().waitFor();
    });

    await capture(`resposta-${outcome}`, response, page.locator(form).first());
  }
}
