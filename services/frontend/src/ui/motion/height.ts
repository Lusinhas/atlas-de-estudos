export class PanelHeight {
  private animation?: Animation;
  private height: number;

  constructor(
    private frame: HTMLElement,
    private content: HTMLElement,
    private duration: number,
  ) {
    this.height = this.measure();
  }

  resize(animate: boolean) {
    const next = this.measure();

    if (next === this.height) {
      return;
    }

    const moving = this.animation?.playState === "running";
    const from = moving ? this.frame.getBoundingClientRect().height : this.height;
    this.stop();
    this.height = next;

    if (animate && typeof this.frame.animate === "function" && from !== next) {
      this.animate(from, next);
    }
  }

  stop() {
    this.animation?.cancel();
    this.animation = undefined;
    delete this.frame.dataset.resizing;
  }

  private measure() {
    const border = this.frame.offsetHeight - this.frame.clientHeight;

    return this.content.getBoundingClientRect().height + border;
  }

  private animate(from: number, to: number) {
    const animation = this.frame.animate(
      [{ height: `${from}px` }, { height: `${to}px` }],
      {
        duration: this.duration,
        easing: "cubic-bezier(.25,.7,.3,1)",
        fill: "backwards",
      },
    );

    this.frame.dataset.resizing = "";
    this.animation = animation;
    animation.onfinish = () => {
      if (this.animation === animation) {
        this.stop();
      }
    };
  }
}
