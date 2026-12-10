# Walzer · one-sentence remake

A small remake of [Walzer](https://github.com/DominikScholz/walzer) by Dominik Scholz ([@dom_scholz](https://x.com/dom_scholz)), MIT. Not the original site.

Everything in the Walzer editor is unchanged. Added: a one-sentence input under the top bar with two examples ("rainy night in New York, melancholy", "misty dawn at West Lake"). Click one: the sentence types itself, the song's code appears line by line, then it plays. The examples were written beforehand; the input is not connected to an AI.

Files added: `web/prompt-bar.ts`, `web/prompt-bar.css`, `examples/rainy-night-new-york.music.js`, `examples/misty-dawn-west-lake.music.js`. Changed: `web/main.ts` (+27 lines).

Run: `npm install && npm run dev`. Live demo: see the repository's GitHub Pages.
