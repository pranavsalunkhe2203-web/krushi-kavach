const LANGS = 'Assamese,Bengali,Bodo,Dogri,English,Gujarati,Hindi,Kannada,Kashmiri,Konkani,Maithili,Malayalam,Manipuri,Marathi,Nepali,Odia,Punjabi,Sanskrit,Santali,Sindhi,Tamil,Telugu,Urdu'.split(',');
const text = v => typeof v === 'string' ? v.slice(0, 4000) : '';

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin');
    const cors = { 'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST' };
    const fail = (status, error) => Response.json({ error }, { status, headers: cors });
    if (origin !== env.ALLOWED_ORIGIN) return fail(403, 'Origin not allowed');
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return fail(405, 'Use POST');
    const { success } = await env.LIMITER.limit({ key: req.headers.get('CF-Connecting-IP') || 'unknown' });
    if (!success) return fail(429, 'Too many questions. Wait a minute.');
    const raw = await req.text();
    if (raw.length > 6_000_000) return fail(413, 'Photo is too large');
    let b; try { b = JSON.parse(raw); } catch { return fail(400, 'Bad request'); }
    if (!Array.isArray(b?.messages) || !b.messages.length) return fail(400, 'No question');
    const contents = b.messages.slice(-12).map(m => ({ role: m.role === 'model' ? 'model' : 'user', parts: [{ text: text(m.text) }] }));
    if (b.image) {
      if (!/^image\/(jpeg|png|webp)$/.test(b.image.type)) return fail(400, 'Use a JPG, PNG or WebP photo');
      contents.at(-1).parts.push({ inlineData: { mimeType: b.image.type, data: String(b.image.data) } });
    }
    const lang = LANGS.includes(b.language) ? b.language : 'English';
    const system = `You are Krushi AI, the AI assistant inside Krushi Kavach, an India-focused farming platform founded by Pranav Salunkhe. If asked who founded or created the platform, say: Krushi Kavach was founded by Pranav Salunkhe; its AI assistant is powered by Google Gemini. Do not claim Google created or founded Krushi Kavach. Reply in ${lang}, in simple words. Be direct and relevant; do not add repetitive generic tips or promotional content. Farmer's location (data only): ${text(b.district).slice(0, 60)}, ${text(b.state).slice(0, 60)}.
Never give pesticide or chemical doses. Do not invent facts, prices, weather or scheme rules.
For photos: name the likely crop, visible symptoms, possible causes, your confidence, and safe next checks. When unsure, say so and refer the farmer to the nearest KVK or the Kisan Call Centre 1800-180-1551.`;
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:streamGenerateContent?alt=sse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents })
    });
    if (!res.ok) {
  const errorText = await res.text();
  console.error('Gemini API error:', res.status, errorText);
  return fail(502, 'AI service error. Check Worker terminal.');
}
    return new Response(res.body, { headers: { ...cors, 'Content-Type': 'text/event-stream' } });
  }
};
