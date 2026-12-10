// Prompt: "rainy night in Tokyo, melancholy"
// Decisions (sentence -> song):
//  - Mood: slow and sad -> 80 BPM, A minor (lo-fi city night) (Am9 - Fmaj7 - Dm9 - E7 turnaround), 16 bars, loops.
//  - Weather: rain -> filtered pink noise (band-limited, no hiss) + sparse glass drops.
//  - Place: city night -> electric-piano arpeggios (bundled keys synth, soft and a little late), vibraphone lead like neon on wet glass.
//  - Layers (intensity): rain + pad + piano from the start;
//    bass and soft drums join above 35%; one vibraphone melody above 70%.
//  - Gentle: low gains, long releases, drums sparse and soft, melody with rests, highs cut at 6 kHz.
import { chord, degree, note, rand, song, sound, stack } from "walzerjs";

const changes = `<Am9 Fmaj7 Dm9 E7  Am9 Fmaj7 Dm7 E7
                  Fmaj7 Em7 Dm9 Am9  Fmaj7 Dm7 E7 Am9>`;

// Rain: a steady wash of soft noise whose brightness drifts, and glass drops now and then.
const rain = sound("pink*8").hpf(700).lpf(sine.slow(8).range(2400, 4200)).gain(0.045)
  .pan(rand.range(0.2, 0.8)).room(0.2);
const drops = note("[~ e6 ~ ~] [~ ~ b5 ~] [~ ~ ~ ~] [a5 ~ ~ ~]").sound("glass")
  .prob(0.45).gain(0.16).release(1.2).pan(rand.seed(3).range(0.15, 0.85))
  .room(0.45);

// Pad: a soft warm pad holding each chord, long reverb.
const pad = chord(changes).voicing().anchor("g4").sound("warmPad").gain(0.07)
  .attack(0.8).release(2.5).lpf(2600).room(0.5);

// Electric piano: broken chords, lazy lo-fi timing, uneven touch.
const piano = chord(changes).voicing("rootless").anchor("e5")
  .arp("0 1 2 3 2 1 ~ 2").sound("keys").gain(0.16).release(1.2).tremolo(3, 0.12)
  .nudge(rand.seed(5).range(0.015, 0.06)).humanize(0.3).lpf(3800).room(0.3);

// Bass: one low root per chord, soft and round (above 35%).
const bass = chord(changes).rootNotes(2).struct("x@3 ~ x ~@2 ~ ~").sound("sub")
  .gain(0.2).adsr(0.02, 0.3, 0.6, 0.8).lpf(500);
// Soft drums: a faint kick, a rim click on beat four, brushed shaker (above 35%).
const kick = sound("kickSoft ~ ~ [~ kickSoft] ~ ~ kickSoft ~").gain(0.22).lpf(1400);
const snare = sound("~ ~ snareSoft ~").gain(0.1).lpf(3200).room(0.3);
const hats = sound("hat*8").velocity(".4 .2 .3 .2").gain(0.04).hpf(4000).lpf(7000).pan(0.6);
const rim = sound("~ ~ ~ rimclick").prob(0.7).gain(0.12).lpf(3500).pan(0.35).room(0.25);
const shaker = sound("~ shaker ~ shaker").gain(0.05).hpf(2000).lpf(6000).pan(0.65);

// Vibraphone melody with plenty of rests (above 70%). A minor, degree 0 = A.
const lead = degree(`<[~ 4 ~ 2@2 ~ 1 ~] [~ ~ 3 ~ 2 ~ 0@2] [~ 4 ~ 5@2 4 ~ 2 ~] [0@4 ~@4]
                      [~ 4 ~ 2@2 ~ 1 ~] [~ ~ 3 ~ 5 ~ 4@2] [~ 7 ~ 5@2 4 ~ 2 ~] [4@3 ~ 1@2 ~@3]
                      [~ 3 ~ 5@2 ~ 4 2] [~ ~ 2 ~ 1 ~ 2@2] [~ 4 ~ 3@2 ~ 1 ~] [0@5 ~@3]
                      [~ 3 ~ 5@2 ~ 4 2] [~ 3 ~ 2@2 ~ 1 ~] [~ 4 ~ 2 ~ 1 0 ~] [0@6 ~@2]>`)
  .scale("A4:minor").sound("vibraphone").gain(0.22).release(1.5).tremolo(4.5, 0.15)
  .lpf(5000).room(0.4);

export default song(
  { title: "Rainy night in Tokyo", bpm: 80, bars: 16,
    each: (t) => t.roomsize(3), master: { gain: 2.6, ceiling: -1, limiter: "soft" } },
  { rain, drops, pad, piano, 0.35: { bass, kick, snare, hats, rim, shaker }, 0.7: { lead } },
);
