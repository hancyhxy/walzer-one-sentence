// Prompt: "misty dawn at West Lake"
// Decisions (sentence -> song):
//  - Mood: calm and bright -> 60 BPM, G major pentatonic colours (Gmaj9 - Em7 - Cmaj7 - D6), 16 bars, loops.
//  - Weather: mist -> a very soft pad with a long reverb; water -> filtered noise + sparse bell drops.
//  - Place: a lake -> concert harp as the main instrument, one soft sung "oo" voice as the lead.
//  - Layers (intensity): water + pad + harp from the start;
//    sub bass and soft drums join above 35%; one voice melody above 70%.
//  - Gentle: low gains, long releases, only a faint kick and shaker, melody with rests, highs cut at 6 kHz.
import { chord, degree, note, rand, song, sound, stack } from "walzerjs";

const changes = `<Gmaj9 Em7 Cmaj7 D6  Gmaj9 Em7 Am7 D6
                  Cmaj7 Bm7 Em7 D6  Cmaj7 Am7 D6 Gmaj9>`;

// Water: gentle lapping noise swelling slowly, and rare bell drops that ring long.
const water = sound("brown*4").hpf(300).lpf(sine.slow(4).range(900, 2200)).gain(0.06)
  .pan(rand.range(0.25, 0.75)).room(0.3);
const drops = note("[~ d6 ~ ~] [~ ~ ~ g6] [~ ~ ~ ~] [b5 ~ ~ ~]").sound("bell")
  .prob(0.4).gain(0.1).release(2.5).pan(rand.seed(4).range(0.2, 0.8)).lpf(5000).room(0.55);

// Mist: a soft pad, slow to arrive and slow to leave, drenched in reverb.
const pad = chord(changes).voicing().anchor("d5").sound("warmPad").gain(0.075)
  .attack(1.4).release(3).lpf(2200).room(0.65);

// Harp: rolled chords upward, with gaps, as ripples.
const harp = chord(changes).voicing("close").anchor("g5")
  .arp("0 1 2 3 ~ 2 1 ~").sound("harp").gain(0.32).release(2)
  .nudge(rand.seed(6).range(0, 0.03)).humanize(0.25).lpf(6000).room(0.4);

// Bass and soft drums (above 35%).
const bass = chord(changes).rootNotes(2).struct("x@4 ~ ~ x ~").sound("sub")
  .gain(0.2).adsr(0.03, 0.4, 0.6, 1).lpf(450);
const kick = sound("kickSoft ~ ~ ~ ~ ~ ~ ~").gain(0.16).lpf(1200);
const shaker = sound("~ shaker ~ ~ ~ shaker ~ ~").gain(0.05).hpf(2000).lpf(6000).pan(0.6);
const rim = sound("~ ~ ~ ~ rimclick ~ ~ ~").prob(0.6).gain(0.1).lpf(3500).pan(0.4).room(0.3);

// Voice: a soft "oo" singing a G major pentatonic tune (degrees of the scale, 0 = G), with rests (above 70%).
const lead = degree(`<[~ 2@2 ~ 4 ~ 2 ~] [~ 1@2 ~ 0 ~@3] [~ 2 ~ 4@2 5 ~ 4] [2@4 ~@4]
                      [~ 2@2 ~ 4 ~ 5 ~] [~ 4@2 ~ 2 ~@3] [~ 1 ~ 2@2 4 ~ 2] [0@4 ~@4]
                      [~ 4@2 ~ 5 ~ 4 ~] [~ 2@2 ~ 1 ~@3] [~ 2 ~ 4@2 2 ~ 1] [0@4 ~@4]
                      [~ 2@2 ~ 4 ~ 5 ~] [~ 4 ~ 2@2 1 ~ ~] [~ 1 ~ 2@2 ~ 1 ~] [0@6 ~@2]>`)
  .scale("G4:major pentatonic").sound("voxOo").gain(0.35).attack(0.12)
  .lpf(4500).room(0.5);

export default song(
  { title: "Misty dawn at West Lake", bpm: 60, bars: 16,
    each: (t) => t.roomsize(3), master: { gain: 2.6, ceiling: -1, limiter: "soft" } },
  { water, drops, pad, harp, 0.35: { bass, kick, rim, shaker }, 0.7: { lead } },
);
