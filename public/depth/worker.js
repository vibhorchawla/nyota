/* Takes RGBA pixels, gives back how near each one is (0 far, 1 near), at the same size. */
import * as ort from "./ort.mjs";

ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
ort.env.wasm.wasmPaths = new URL("./", import.meta.url).href;
let model;
const MEAN = [0.485, 0.456, 0.406];
const STD = [0.229, 0.224, 0.225];

onmessage = async ({ data: { id, pixels, w, h } }) => {
  try {
    model ??= ort.InferenceSession.create(new URL("./model.onnx", import.meta.url).href, { executionProviders: ["wasm"] });
    const session = await model.catch((e) => { model = undefined; throw e; });
    const n = w * h;
    const input = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) input[c * n + i] = (pixels[i * 4 + c] / 255 - MEAN[c]) / STD[c];
    const out = await session.run({ [session.inputNames[0]]: new ort.Tensor("float32", input, [1, 3, h, w]) });
    const t = out[session.outputNames[0]];
    const d = Float32Array.from(t.data);
    const order = Float32Array.from(d).sort();
    const lo = order[Math.floor(n * 0.01)];
    const hi = order[Math.floor(n * 0.995)];
    for (let i = 0; i < n; i++) d[i] = Math.min(1, Math.max(0, (d[i] - lo) / (hi - lo || 1)));
    postMessage({ id, near: d, w: t.dims.at(-1), h: t.dims.at(-2) }, [d.buffer]);
  } catch (e) {
    postMessage({ id, error: String(e?.message ?? e) });
  }
};
