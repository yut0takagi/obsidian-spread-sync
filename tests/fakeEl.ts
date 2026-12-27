/** The few Obsidian element helpers the renderers use, without a DOM. Text is only ever stored as text. */
export class FakeEl {
  children: FakeEl[] = [];
  text = "";

  constructor(readonly tag: string) {}

  createEl(tag: string, opts: { text?: string } = {}): FakeEl {
    const child = new FakeEl(tag);
    child.text = opts.text ?? "";
    this.children.push(child);
    return child;
  }

  createSpan(opts: { text?: string } = {}): FakeEl {
    return this.createEl("span", opts);
  }

  setText(text: string): void {
    this.text = text;
  }

  setAttribute(): void {}

  empty(): void {
    this.children = [];
    this.text = "";
  }

  tags(): string[] {
    return [this.tag, ...this.children.flatMap((c) => c.tags())];
  }

  texts(): string[] {
    return [this.text, ...this.children.flatMap((c) => c.texts())].filter((t) => t !== "");
  }

  asHTMLElement(): HTMLElement {
    return this as unknown as HTMLElement;
  }
}
