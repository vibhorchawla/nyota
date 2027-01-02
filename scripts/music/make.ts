/**
 * Plays every tune into public/music, and notes where each one loops.
 *   npm run music            all of them
 *   npm run music garba dhol just these
 * Needs Edge or Chrome on the computer: the browser does the squeezing to .m4a.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { SR } from "./dsp.ts";
import { Desk } from "./desk.ts";
import { NORTH } from "./tunes-north.ts";
import { SOUTH } from "./tunes-south.ts";
import { WORLD } from "./tunes-world.ts";

const ALL = { ...NORTH, ...SOUTH, ...WORLD };
const root = join(import.meta.dirname, "../..");
const r3 = (x: number) => Math.round(x * 1e5) / 1e5;

if (!isMainThread) {
  parentPort!.on("message", (key: string) => {
    const desk = new Desk(ALL[key]);
    ALL[key].play(desk);
    const { L, R, body, from, to } = desk.finish(), b = Buffer.alloc(44 + L.length * 4);
    b.write("RIFF", 0); b.writeUInt32LE(36 + L.length * 4, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
    b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(L.length * 4, 40);
    for (let i = 0; i < L.length; i++) { b.writeInt16LE(Math.round(L[i] * 32767), 44 + i * 4); b.writeInt16LE(Math.round(R[i] * 32767), 46 + i * 4); }
    writeFileSync(join(workerData.dir, `${key}.wav`), b);
    parentPort!.postMessage({ key, bar: r3(desk.bar), body: r3(body), from: r3(from), to: r3(to) });
  });
} else {
  const keys = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(ALL);
  const dir = mkdtempSync(join(tmpdir(), "nyota-music-")), out = join(root, "public/music"), table = join(root, "src/lib/audio/tunes.json");
  mkdirSync(out, { recursive: true });
  const made: Record<string, { bar: number; body: number; from: number; to: number }> = existsSync(table) ? JSON.parse(readFileSync(table, "utf8")) : {};
  const queue = [...keys];
  await Promise.all(Array.from({ length: Math.min(keys.length, Math.max(1, availableParallelism() >> 1)) }, () => new Promise<void>((ok, no) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { dir } });
    const next = () => { const k = queue.shift(); if (k) w.postMessage(k); else void w.terminate().then(() => ok()); };
    w.on("message", ({ key, ...at }) => { made[key] = at; console.log("played", key); next(); });
    w.on("error", no);
    next();
  })));

  const page = `<script type="module">
    import { Output, Mp4OutputFormat, BufferTarget, AudioBufferSource } from "/mediabunny.js";
    for (const key of ${JSON.stringify(keys)}) try {
      const wav = await new OfflineAudioContext(2, 1, ${SR}).decodeAudioData(await (await fetch("/wav/" + key)).arrayBuffer());
      const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target: new BufferTarget() });
      const source = new AudioBufferSource({ codec: "aac", bitrate: 96000 });
      output.addAudioTrack(source); await output.start(); await source.add(wav); await output.finalize();
      await fetch("/done/" + key, { method: "POST", body: output.target.buffer });
    } catch (e) { await fetch("/fail/" + key, { method: "POST", body: String(e) }); }
  </script>`;
  const browser = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find(existsSync);
  if (!browser) throw new Error("No Edge or Chrome found to make the .m4a files.");
  let left = keys.length, failed = 0;
  await new Promise<void>((ok, no) => {
    let edge: ReturnType<typeof spawn> | undefined;
    const server = createServer((req, res) => {
      const [, what, key] = (req.url ?? "").split("/");
      if (what === "mediabunny.js") return void res.setHeader("content-type", "text/javascript").end(readFileSync(join(root, "node_modules/mediabunny/dist/bundles/mediabunny.min.mjs")));
      if (what === "wav" && key in ALL) return void res.end(readFileSync(join(dir, `${key}.wav`)));
      if ((what === "done" || what === "fail") && key in ALL) {
        const bits: Buffer[] = [];
        return void req.on("data", (b) => bits.push(b)).on("end", () => {
          const body = Buffer.concat(bits);
          if (what === "done") { writeFileSync(join(out, `${key}.m4a`), body); console.log("saved", key, Math.round(body.length / 1024) + " KB"); } else { failed++; console.error("failed", key, body.toString()); }
          res.end();
          if (!--left) { edge?.kill(); server.close(); server.closeAllConnections(); ok(); }
        });
      }
      res.setHeader("content-type", "text/html").end(page);
    });
    server.on("error", no);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address() as { port: number };
      edge = spawn(browser, ["--headless=new", "--disable-gpu", "--no-first-run", `--user-data-dir=${join(dir, "browser")}`, `http://127.0.0.1:${port}/`], { stdio: "ignore" });
      edge.on("error", no);
    });
  });
  writeFileSync(table, `{\n${Object.keys(ALL).filter((k) => made[k]).map((k) => `  "${k}": ${JSON.stringify(made[k])}`).join(",\n")}\n}\n`);
  try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* the browser may still hold its folder; the system clears it */ }
  if (failed) process.exitCode = 1;
}
