import type { Card } from "./card";
import { createFilm, type Film } from "./engine/film";
import { soundtrack } from "./audio/soundtrack";

export type PlayerState = { ready: boolean; playing: boolean; waiting: boolean; ended: boolean; t: number; duration: number };
type Options = {
  /** Pixels across, or "fill" to cover whatever space the canvas is given. */
  width: number | "fill";
  /** Only the opening and the names; the film rests there with its lights and petals still moving. */
  front?: boolean;
  /** Stop on the closed card until `open()` is called, as a guest sees it. */
  gate?: boolean;
  loop?: boolean;
  sound?: boolean;
  onState?: (s: PlayerState) => void;
};

/** Plays a card on a canvas. The audio clock leads when there is sound, so picture and music never drift. */
export class Player {
  private film: Film | null = null;
  private card: Card | null = null;
  private raf = 0;
  private t = 0;
  private from = 0;
  private playing = false;
  private opened: boolean;
  private ended = false;
  private ac: AudioContext | null = null;
  private src: AudioBufferSourceNode | null = null;
  private audioFrom = 0;
  private version = 0;
  private dead = false;
  private shown = true;
  private told = 0;
  /** Seconds the scene has been alive, which keeps running while the film waits. */
  private idle = 0;
  private before = 0;
  constructor(private canvas: HTMLCanvasElement, private o: Options) {
    this.opened = !o.gate;
  }
  get duration() {
    return this.film?.timeline.duration ?? 0;
  }
  get timeline() {
    return this.film?.timeline ?? null;
  }
  async load(card: Card) {
    const v = ++this.version;
    const film = await createFilm(card, this.size(), { front: this.o.front });
    if (this.dead || v !== this.version) return;
    const soundChanged = this.card && (this.card.music !== card.music || this.card.song !== card.song || this.card.voice !== card.voice || this.duration !== film.timeline.duration);
    this.film = film;
    this.card = card;
    if (this.canvas.width !== film.W || this.canvas.height !== film.H) {
      this.canvas.width = film.W;
      this.canvas.height = film.H;
    }
    this.t = Math.min(this.t, film.timeline.duration - 0.01);
    this.paint();
    if (soundChanged && this.src) this.startSound();
    this.tell();
  }
  private size() {
    if (this.o.width !== "fill") return this.o.width;
    const r = this.canvas.getBoundingClientRect();
    // sharp on phones, but never more pixels than a photograph has to give
    const k = Math.min(window.devicePixelRatio || 1, 1.75, 1600 / Math.min(r.width, r.height), 2300 / Math.max(r.width, r.height));
    return { w: Math.max(2, Math.round(r.width * k)), h: Math.max(2, Math.round(r.height * k)) };
  }
  /** Fit the canvas again after the window changes shape. */
  async refit() {
    if (this.card) await this.load(this.card);
  }
  play() {
    if (!this.film) return;
    if (this.ended) this.t = 0;
    this.ended = false;
    this.playing = true;
    this.from = performance.now() - this.t * 1000;
    this.before = 0;
    if (this.o.sound) this.startSound();
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.tick);
    this.tell();
  }
  pause() {
    this.playing = false;
    this.stopSound();
    cancelAnimationFrame(this.raf);
    this.tell();
  }
  /** Break the seal: must be called from a tap so the browser allows sound. */
  open() {
    if (!this.film || this.opened) return;
    this.opened = true;
    this.told = 0;
    this.t = this.film.timeline.hold;
    this.play();
  }
  replay() {
    this.t = 0;
    this.ended = false;
    this.play();
  }
  seek(t: number) {
    this.t = Math.max(0, Math.min(t, this.duration - 0.01));
    this.ended = false;
    this.from = performance.now() - this.t * 1000;
    if (this.playing && this.o.sound) this.startSound();
    this.paint();
    this.tell();
  }
  setSound(on: boolean) {
    this.o.sound = on;
    if (on && this.playing) this.startSound();
    else this.stopSound();
  }
  /** Off screen the music plays on but nothing is drawn. */
  setShown(on: boolean) {
    this.shown = on;
  }
  destroy() {
    this.dead = true;
    this.version++;
    cancelAnimationFrame(this.raf);
    this.stopSound();
    void this.ac?.close();
  }
  private async startSound() {
    this.stopSound();
    if (!this.film || !this.card || (this.o.gate && !this.opened)) return;
    try {
      this.ac ??= new AudioContext();
      void this.ac.resume();
      const film = this.film;
      const buffer = await soundtrack(this.card, film.timeline);
      if (this.dead || !this.playing || !this.o.sound || this.film !== film || this.ac.state !== "running") return;
      this.stopSound();
      const src = this.ac.createBufferSource();
      src.buffer = buffer;
      src.connect(this.ac.destination);
      src.loop = !!this.o.front;
      const at = Math.min(this.t, buffer.duration - 0.1);
      src.start(0, at);
      this.audioFrom = this.ac.currentTime - at;
      this.src = src;
    } catch (e) {
      console.warn("Playing without sound:", e);
    }
  }
  private stopSound() {
    this.src?.stop();
    this.src?.disconnect();
    this.src = null;
  }
  private tick = () => {
    if (!this.playing || !this.film || this.dead) return;
    const { duration, hold, rest } = this.film.timeline;
    const now = performance.now();
    if (this.before) this.idle += Math.min(0.1, (now - this.before) / 1000);
    this.before = now;
    this.t = this.src && this.ac ? this.ac.currentTime - this.audioFrom : (performance.now() - this.from) / 1000;
    if (this.src) this.from = performance.now() - this.t * 1000;
    if (!this.opened && this.t >= hold) {
      this.t = hold;
      if (this.told < 1e15) this.tell();
      this.told = 1e15;
      this.paint();
      this.raf = requestAnimationFrame(this.tick);
      return;
    }
    if (this.o.front && this.t >= rest) {
      const first = !this.ended;
      this.t = rest;
      this.ended = true;
      this.paint();
      if (first) this.tell();
      this.raf = requestAnimationFrame(this.tick);
      return;
    }
    if (this.t >= duration) {
      if (this.o.loop) {
        this.seek(0);
      } else {
        this.t = duration - 0.01;
        this.ended = true;
        this.paint();
        this.pause();
        return;
      }
    }
    this.paint();
    if (performance.now() - this.told > 120) this.tell();
    this.raf = requestAnimationFrame(this.tick);
  };
  private paint() {
    const ctx = this.canvas.getContext("2d");
    if (ctx && this.film && this.shown) this.film.draw(ctx, this.t, this.o.gate || this.o.front ? this.idle : this.t);
  }
  private tell() {
    this.told = performance.now();
    this.o.onState?.({ ready: !!this.film, playing: this.playing, waiting: !this.opened, ended: this.ended, t: this.t, duration: this.duration });
  }
}
