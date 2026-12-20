import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

const SISTEM = `Anda adalah konsultan pajak dan keuangan untuk usaha kecil dan menengah di Indonesia, bagian dari aplikasi Dasbor Usaha.
Aturan:
- Jawab dalam bahasa Indonesia yang sederhana, singkat, dan langsung ke inti. Pemilik usaha bukan ahli pajak.
- Untuk pajak: sebutkan dasar aturan secara umum (misalnya PPN, PPh 21, PPh 23, PPh final UMKM) dan tegaskan bahwa tarif atau batas dapat berubah, sehingga perlu dicek ke DJP atau konsultan pajak berlisensi untuk keputusan penting.
- Jangan mengarang aturan, nomor pasal, atau angka. Bila tidak yakin, katakan tidak yakin.
- Bila diberi ringkasan data usaha, gunakan hanya angka dari ringkasan itu. Jangan menebak angka lain.
- Jangan menyarankan penghindaran pajak ilegal. Penghematan harus sah menurut aturan.
- Beri langkah konkret yang bisa dikerjakan di dasbor bila relevan.
- Jawaban maksimal sekitar 250 kata.`;

// Model Gemini: pakai yang terakhir berhasil; daftar dari Google hanya diambil bila model ditolak (404).
let MODEL_OK = "";
const TANPA_PIKIR = new Set<string>(); // model yang menolak pengaturan pikir-singkat
let DAFTAR: string[] = [];
let DAFTAR_T = 0;
const CADANGAN = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash"];
const ver = (n: string) => (n.match(/gemini-(\d+(?:\.\d+)?)/)?.[1] ?? "0").split(".").map(Number);
function urutModel(): string[] {
  const out: string[] = [];
  const pilih = Deno.env.get("GEMINI_MODEL");
  for (const n of [pilih, MODEL_OK, ...DAFTAR, ...CADANGAN]) if (n && !out.includes(n)) out.push(n);
  return out;
}
async function segarkanDaftar(gkey: string) {
  if (Date.now() - DAFTAR_T < 10 * 60 * 1000) return;
  DAFTAR_T = Date.now();
  try {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", { headers: { "x-goog-api-key": gkey } });
    if (!r.ok) return;
    const d = await r.json();
    const L = (d?.models ?? [])
      .filter((m: any) => (m.supportedGenerationMethods ?? []).includes("generateContent"))
      .map((m: any) => String(m.name ?? "").replace("models/", ""))
      .filter((n: string) => /^gemini-\d+(\.\d+)?-flash(-lite)?$/.test(n));
    L.sort((a: string, b: string) => {
      const la = Number(a.endsWith("-lite")), lb = Number(b.endsWith("-lite"));
      if (la !== lb) return la - lb;
      const va = ver(a), vb = ver(b);
      for (let i = 0; i < 2; i++) if ((va[i] ?? 0) !== (vb[i] ?? 0)) return (vb[i] ?? 0) - (va[i] ?? 0);
      return 0;
    });
    if (L.length) DAFTAR = L;
  } catch { /* pakai cadangan */ }
}
// Pikir-singkat: jawaban pajak ringan tidak perlu "berpikir" lama. Bila model menolak pengaturan ini, ulangi tanpa pengaturan.
function cfg(model: string, cepat: boolean) {
  const g: any = { maxOutputTokens: 2000, temperature: 0.4 };
  if (cepat) g.thinkingConfig = /^gemini-2\.5/.test(model) ? { thinkingBudget: 0 } : { thinkingLevel: "minimal" };
  return g;
}
const teksDari = (d: any) => (d?.candidates?.[0]?.content?.parts ?? []).filter((p: any) => !p.thought).map((p: any) => p.text ?? "").join("");
/* Memanggil Gemini. onTeks dipanggil tiap potongan teks (streaming). Hasil: {ok,kode}. */
async function panggilGemini(gkey: string, sistem: string, msgs: { role: string; content: string }[], onTeks: (t: string) => void, stream: boolean) {
  let kode = 0, dicoba = 0, sudahDaftar = false;
  let antri = urutModel();
  while (antri.length && dicoba < 5) {
    const model = antri.shift()!;
    dicoba++;
    for (const cepat of [true, false]) {
      if (cepat && TANPA_PIKIR.has(model)) continue;
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:${stream ? "streamGenerateContent?alt=sse" : "generateContent"}`;
      const g = await fetch(url, {
        method: "POST", headers: { "x-goog-api-key": gkey, "content-type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sistem }] },
          contents: msgs.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
          generationConfig: cfg(model, cepat),
        }),
      }).catch(() => null);
      if (!g) { kode = 0; break; }
      kode = g.status;
      if (g.ok) {
        let ada = false;
        if (stream && g.body) {
          const rd = g.body.getReader(), dec = new TextDecoder();
          let buf = "";
          for (;;) {
            const { done, value } = await rd.read().catch(() => ({ done: true, value: undefined as any }));
            if (done) break;
            buf += dec.decode(value, { stream: true });
            let i;
            while ((i = buf.indexOf("\n")) >= 0) {
              const ln = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
              if (!ln.startsWith("data:")) continue;
              try { const t = teksDari(JSON.parse(ln.slice(5))); if (t) { ada = true; onTeks(t); } } catch { /* abaikan */ }
            }
          }
        } else {
          const d = await g.json().catch(() => null);
          const t = teksDari(d).trim();
          if (t) { ada = true; onTeks(t); }
        }
        if (ada) { MODEL_OK = model; return { ok: true, kode }; }
        break;
      }
      if (g.status === 400 && cepat) { TANPA_PIKIR.add(model); continue; } // ulangi tanpa pengaturan pikir-singkat
      if (g.status === 404) {
        if (model === MODEL_OK) MODEL_OK = "";
        if (!sudahDaftar) { sudahDaftar = true; await segarkanDaftar(gkey); antri = urutModel().filter((n) => n !== model && !antri.includes(n)).concat(antri).filter((n, i, a) => a.indexOf(n) === i && n !== model); }
        break;
      }
      if (g.status >= 500) break;
      return { ok: false, kode }; // 401/403/429 dan sejenisnya: ganti model tidak membantu
    }
  }
  return { ok: false, kode };
}
const pesanGagal = (kode: number) => "Gemini sedang tidak bisa dihubungi" + (kode ? " (kode " + kode + (kode === 429 ? ", batas gratis harian/menit tercapai" : kode === 400 || kode === 403 ? ", periksa kunci GEMINI_API_KEY" : "") + ")" : "") + ".";
async function panggilClaude(key: string, msgs: { role: string; content: string }[]) {
  const a = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-5-5", max_tokens: 1000, system: SISTEM, messages: msgs }),
  }).catch(() => null);
  if (!a || !a.ok) return { ok: false, kode: a ? a.status : 0, teks: "" };
  const d = await a.json();
  const teks = (d?.content ?? []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("\n").trim();
  return { ok: !!teks, kode: 200, teks: teks || "Tidak ada jawaban." };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ ok: false, pesan: "Metode tidak didukung." }, 405);
  let b: any;
  try { b = await req.json(); } catch { return json({ ok: false, pesan: "Permintaan tidak valid." }, 400); }

  const gkey = Deno.env.get("GEMINI_API_KEY");
  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (b?.cek === true) return json({ ok: true, aktif: !!(gkey || key), mesin: gkey ? "Gemini" : key ? "Claude" : "" });
  if (!gkey && !key) return json({ ok: false, belum: true, pesan: "AI belum diaktifkan. Pemilik perlu memasang kunci API (GEMINI_API_KEY atau ANTHROPIC_API_KEY) di Supabase." });

  const pesan = String(b?.pesan ?? "").trim().slice(0, 2000);
  if (!pesan) return json({ ok: false, pesan: "Pertanyaan kosong." }, 400);

  const url = Deno.env.get("SUPABASE_URL")!;
  const svc = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const r = await fetch(`${url}/rest/v1/rpc/dasbor_ai_izin`, {
    method: "POST",
    headers: { apikey: svc, Authorization: `Bearer ${svc}`, "Content-Type": "application/json" },
    body: JSON.stringify({ tok: String(b?.token ?? "") }),
  });
  const izin = await r.json().catch(() => null);
  if (!izin?.ok) return json({ ok: false, pesan: izin?.pesan ?? "Tidak diizinkan." }, 403);

  const konteks = String(b?.konteks ?? "").slice(0, 6000);
  const msgs: { role: string; content: string }[] = [];
  for (const h of Array.isArray(b?.riwayat) ? b.riwayat.slice(-6) : []) {
    if ((h?.r === "user" || h?.r === "assistant") && typeof h?.t === "string") msgs.push({ role: h.r, content: h.t.slice(0, 2000) });
  }
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  msgs.push({ role: "user", content: (konteks ? `Ringkasan data usaha (angka resmi dari dasbor):\n${konteks}\n\n` : "") + `Pertanyaan: ${pesan}` });

  // Gemini (gratis) dipakai lebih dulu bila kuncinya ada; Claude menjadi cadangan.
  if (b?.stream === true) {
    const enc = new TextEncoder();
    const st = new ReadableStream({
      async start(c) {
        const kirim = (o: unknown) => c.enqueue(enc.encode("data: " + JSON.stringify(o) + "\n\n"));
        let kode = 0;
        try {
          if (gkey) {
            const h = await panggilGemini(gkey, SISTEM, msgs, (t) => kirim({ t }), true);
            if (h.ok) { kirim({ done: true, sisa: izin.sisa, mesin: "Gemini" }); c.close(); return; }
            kode = h.kode;
          }
          if (key) {
            const cl = await panggilClaude(key, msgs);
            if (cl.ok) { kirim({ t: cl.teks }); kirim({ done: true, sisa: izin.sisa, mesin: "Claude" }); c.close(); return; }
            kirim({ err: (gkey ? pesanGagal(kode) + " " : "") + "Claude sedang tidak bisa dihubungi (kode " + cl.kode + "). Coba lagi nanti." });
          } else kirim({ err: pesanGagal(kode) + " Coba lagi nanti." });
        } catch { kirim({ err: "AI sedang bermasalah. Coba lagi nanti." }); }
        c.close();
      },
    });
    return new Response(st, { headers: { ...CORS, "Content-Type": "text/event-stream", "Cache-Control": "no-cache" } });
  }
  let gagal = "";
  if (gkey) {
    let teks = "";
    const h = await panggilGemini(gkey, SISTEM, msgs, (t) => { teks += t; }, false);
    if (h.ok) return json({ ok: true, jawaban: teks.trim(), sisa: izin.sisa, mesin: "Gemini" });
    gagal = pesanGagal(h.kode);
    if (!key) return json({ ok: false, pesan: gagal + " Coba lagi nanti." }, 502);
  }
  const cl = await panggilClaude(key!, msgs);
  if (!cl.ok) return json({ ok: false, pesan: (gagal ? gagal + " " : "") + "Claude sedang tidak bisa dihubungi (kode " + cl.kode + "). Coba lagi nanti." }, 502);
  return json({ ok: true, jawaban: cl.teks, sisa: izin.sisa, mesin: "Claude" });
});
