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

// Daftar model Gemini diambil dari Google supaya tidak rusak ketika model lama dihapus.
let MODEL_OK = "";
let DAFTAR: string[] = [];
let DAFTAR_T = 0;
const CADANGAN = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash"];
const ver = (n: string) => (n.match(/gemini-(\d+(?:\.\d+)?)/)?.[1] ?? "0").split(".").map(Number);
async function modelGemini(gkey: string): Promise<string[]> {
  const pilih = Deno.env.get("GEMINI_MODEL");
  const out: string[] = [];
  if (pilih) out.push(pilih);
  if (MODEL_OK) out.push(MODEL_OK);
  if (Date.now() - DAFTAR_T > 6 * 3600 * 1000) {
    DAFTAR_T = Date.now();
    try {
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", { headers: { "x-goog-api-key": gkey } });
      if (r.ok) {
        const d = await r.json();
        const L = (d?.models ?? [])
          .filter((m: any) => (m.supportedGenerationMethods ?? []).includes("generateContent"))
          .map((m: any) => String(m.name ?? "").replace("models/", ""))
          .filter((n: string) => /^gemini-\d+(\.\d+)?-flash(-lite)?$/.test(n));
        L.sort((a: string, b: string) => {
          const la = Number(a.endsWith("-lite")), lb = Number(b.endsWith("-lite"));
          if (la !== lb) return la - lb; // model biasa dulu, lite belakangan
          const va = ver(a), vb = ver(b);
          for (let i = 0; i < 2; i++) if ((va[i] ?? 0) !== (vb[i] ?? 0)) return (vb[i] ?? 0) - (va[i] ?? 0);
          return 0;
        });
        if (L.length) DAFTAR = L;
      }
    } catch { /* pakai cadangan */ }
  }
  for (const n of [...DAFTAR, ...CADANGAN]) if (!out.includes(n)) out.push(n);
  return out;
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
  let gagal = "";
  if (gkey) {
    const body = JSON.stringify({
      systemInstruction: { parts: [{ text: SISTEM }] },
      contents: msgs.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
      generationConfig: { maxOutputTokens: 3000, temperature: 0.4 },
    });
    let dicoba = 0, kode = 0;
    for (const model of await modelGemini(gkey)) {
      if (dicoba++ >= 4) break;
      const g = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST", headers: { "x-goog-api-key": gkey, "content-type": "application/json" }, body,
      }).catch(() => null);
      if (!g) { kode = 0; continue; }
      kode = g.status;
      if (g.ok) {
        const d = await g.json().catch(() => null);
        const teks = (d?.candidates?.[0]?.content?.parts ?? []).map((p: any) => p.text ?? "").join("\n").trim();
        if (teks) { MODEL_OK = model; return json({ ok: true, jawaban: teks, sisa: izin.sisa, mesin: "Gemini" }); }
        continue;
      }
      if (g.status === 404 || g.status >= 500) { if (model === MODEL_OK) MODEL_OK = ""; continue; } // model dihapus atau sedang gangguan: coba berikutnya
      break; // 400/401/403/429: ganti model tidak membantu
    }
    gagal = "Gemini sedang tidak bisa dihubungi" + (kode ? " (kode " + kode + (kode === 429 ? ", batas gratis harian/menit tercapai" : kode === 400 || kode === 403 ? ", periksa kunci GEMINI_API_KEY" : "") + ")" : "") + ".";
    if (!key) return json({ ok: false, pesan: gagal + " Coba lagi nanti." }, 502);
  }
  const a = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-5-5", max_tokens: 1000, system: SISTEM, messages: msgs }),
  });
  if (!a.ok) return json({ ok: false, pesan: (gagal ? gagal + " " : "") + "Claude sedang tidak bisa dihubungi (kode " + a.status + "). Coba lagi nanti." }, 502);
  const d = await a.json();
  const teks = (d?.content ?? []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("\n").trim();
  return json({ ok: true, jawaban: teks || "Tidak ada jawaban.", sisa: izin.sisa, mesin: "Claude" });
});
