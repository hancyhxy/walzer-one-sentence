// The one-sentence prompt bar and the footer. It does not know the editor: main.ts passes in
// what it needs. Nothing here calls an AI; the two examples were written beforehand.
import "./prompt-bar.css";

export interface PromptExample {
  /** The file stem in examples/, e.g. "rainy-night-new-york". */
  id: string;
  /** The sentence the song was written from. */
  sentence: string;
}

export interface PromptHost {
  examples: PromptExample[];
  /** The code of an example. */
  source(id: string): string;
  /** Switch the page to this song (waveforms, spectrum, title) and empty the editor. */
  begin(id: string): void;
  /** Show this much of the code in the editor. */
  show(text: string): void;
  /** The code is complete: compile it and play. */
  finish(id: string): void;
}

const CHAR_MS = 40;
const LINE_MS = 120;
export const NOT_CONNECTED =
  "The input is not connected to an AI. The examples were written beforehand.";
export const FOOTER =
  "Walzer by Dominik Scholz (@dom_scholz), MIT. This is a remake, not the original site.";

/** Sleeps until `at` (a performance.now() time), so slow frames do not stretch the pace. */
const until = (at: number) =>
  new Promise((r) => setTimeout(r, Math.max(0, at - performance.now())));

export function mountPromptBar(shell: HTMLElement, host: PromptHost) {
  const bar = document.createElement("form");
  bar.className = "prompt-bar";
  bar.setAttribute("aria-label", "Prompt");
  bar.innerHTML = `
    <label class="prompt-label" for="prompt-input">Describe the music you want in one sentence</label>
    <div class="prompt-row">
      <input id="prompt-input" class="prompt-input" type="text" autocomplete="off" spellcheck="false" placeholder="e.g. a quiet harbour at night" />
      <span class="prompt-examples" role="group" aria-label="Examples">
        ${host.examples
          .map(
            (e, i) =>
              `<button type="button" class="prompt-example" data-prompt-example="${e.id}" data-n="${i + 1}" title="Example ${i + 1}">${e.sentence}</button>`,
          )
          .join("")}
      </span>
    </div>
    <p id="prompt-note" class="prompt-note" role="status" aria-live="polite"></p>`;
  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.textContent = FOOTER;
  // Under the top bar, and the footer at the very end.
  shell.querySelector(".topbar")!.after(bar);
  shell.append(footer);

  const input = bar.querySelector<HTMLInputElement>("#prompt-input")!;
  const note = bar.querySelector<HTMLElement>("#prompt-note")!;
  let run = 0;

  const typingState = (on: boolean) => {
    bar.classList.toggle("is-typing", on);
    input.readOnly = on;
  };
  const say = (text: string) => (note.textContent = text);

  async function runExample(example: PromptExample) {
    const mine = ++run;
    say("");
    typingState(true);
    input.value = "";
    let at = performance.now();
    for (const ch of example.sentence) {
      await until((at += CHAR_MS));
      if (mine !== run) return;
      input.value += ch;
    }
    typingState(false);
    // The song switches (waveforms, spectrum) now, as the first line is about to appear.
    host.begin(example.id);
    const lines = host.source(example.id).replace(/\n$/, "").split("\n");
    at = performance.now();
    for (let n = 1; n <= lines.length; n++) {
      if (n > 1) await until((at += LINE_MS));
      if (mine !== run) return;
      host.show(lines.slice(0, n).join("\n"));
    }
    if (mine !== run) return;
    host.finish(example.id);
  }

  bar.addEventListener("click", (e) => {
    const button = (e.target as HTMLElement).closest<HTMLButtonElement>(
      "[data-prompt-example]",
    );
    if (!button) return;
    const example = host.examples.find(
      (x) => x.id === button.dataset.promptExample,
    );
    if (example) void runExample(example);
  });
  // A real keystroke, or Enter: this input is only a front, so say so.
  input.addEventListener("input", () => {
    if (input.readOnly) return;
    run++; // Stops an example still being typed.
    say(NOT_CONNECTED);
  });
  bar.addEventListener("submit", (e) => {
    e.preventDefault();
    if (input.readOnly) return;
    say(NOT_CONNECTED);
  });
}
