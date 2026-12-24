// OpenAI image helper. Key from .env.openai (never printed).
//   node openai-image.mjs --models                                     list image models this key can use
//   node openai-image.mjs <model> <size> <quality> <out.png> "<prompt>" [ref1.png,ref2.png]
// With refs, the edits endpoint is used so characters keep the faces and clothes in the reference images.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const envFile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".env.openai");
if (!process.env.OPENAI_API_KEY && existsSync(envFile)) process.loadEnvFile(envFile);
const key = process.env.OPENAI_API_KEY;
if (!key) { console.error("OPENAI_API_KEY not found in .env.openai"); process.exit(1); }
const auth = { Authorization: `Bearer ${key}` };

if (process.argv[2] === "--models") {
  const r = await fetch("https://api.openai.com/v1/models", { headers: auth });
  const j = await r.json();
  if (!r.ok) { console.error("error", r.status, j.error?.code, j.error?.message); process.exit(1); }
  console.log(j.data.map((m) => m.id).filter((id) => /image|dall/i.test(id)).sort().join("\n"));
  process.exit(0);
}

const [model, size, quality, out, prompt, refs] = process.argv.slice(2);
let r;
if (refs) {
  const fd = new FormData();
  fd.append("model", model); fd.append("prompt", prompt); fd.append("size", size); fd.append("quality", quality); fd.append("n", "1");
  for (const f of refs.split(",")) fd.append("image[]", new Blob([readFileSync(f)], { type: "image/png" }), path.basename(f));
  r = await fetch("https://api.openai.com/v1/images/edits", { method: "POST", headers: auth, body: fd });
} else {
  r = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST", headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({ model, prompt, size, quality, n: 1 }),
  });
}
const j = await r.json();
if (!r.ok) { console.error("error", path.basename(out), r.status, j.error?.code, j.error?.message); process.exit(1); }
writeFileSync(out, Buffer.from(j.data[0].b64_json, "base64"));
console.log("ok", path.basename(out), j.usage?.output_tokens ?? "");
