const LANGS = 'Assamese,Bengali,Bodo,Dogri,English,Gujarati,Hindi,Kannada,Kashmiri,Konkani,Maithili,Malayalam,Manipuri,Marathi,Nepali,Odia,Punjabi,Sanskrit,Santali,Sindhi,Tamil,Telugu,Urdu'.split(',');
const text = v => typeof v === 'string' ? v.slice(0, 4000) : '';
const json = (data, status=200, headers={}) => Response.json(data, {status, headers});

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin');
    const allowed = env.ALLOWED_ORIGIN;
    const cors = {
      'Access-Control-Allow-Origin': allowed,
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Vary': 'Origin'
    };
    const fail = (status, error) => json({error}, status, cors);
    if (origin && origin !== allowed) return fail(403, 'Origin not allowed');
    if (req.method === 'OPTIONS') return new Response(null, {headers:cors});
    const path = new URL(req.url).pathname;

    // Anonymous, opt-in product analytics. No chat text, photos, IP addresses or GPS are stored.
    if (path === '/analytics/event') {
      if (req.method !== 'POST') return fail(405, 'Use POST');
      if (!env.krushi_kavach_analytics) return fail(503, 'Analytics database is not configured');
      let b; try { b = await req.json(); } catch { return fail(400, 'Bad request'); }
      const visitor = typeof b.visitorId === 'string' && /^[a-f0-9-]{20,40}$/i.test(b.visitorId) ? b.visitorId : '';
      const allowedEvents = ['app_open','chat_success','feature_weather','feature_calculator','feature_calendar','feature_soil','feature_schemes','feature_market','camera_open'];
      if (!visitor || !allowedEvents.includes(b.event)) return fail(400, 'Invalid analytics event');
      const state = typeof b.state === 'string' ? b.state.slice(0,80) : '';
      const district = typeof b.district === 'string' ? b.district.slice(0,80) : '';
      await env.krushi_kavach_analytics.prepare('INSERT INTO events (visitor_id,event_type,state,district,created_at) VALUES (?,?,?,?,?)')
        .bind(visitor,b.event,state,district,Math.floor(Date.now()/1000)).run();
      return json({ok:true},200,cors);
    }

    if (path === '/admin/summary') {
      if (req.method !== 'GET') return fail(405, 'Use GET');
      const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i,'');
      if (!env.ADMIN_TOKEN || token.length < 24 || token !== env.ADMIN_TOKEN) return fail(401, 'Admin authentication failed');
      if (!env.krushi_kavach_analytics) return fail(503, 'Analytics database is not configured');
      const now = Math.floor(Date.now()/1000), day = 86400;
      const [total, active7, today, events7, byState, byDistrict, daily, features] = await Promise.all([
        env.krushi_kavach_analytics.prepare('SELECT COUNT(DISTINCT visitor_id) AS n FROM events').first(),
        env.krushi_kavach_analytics.prepare('SELECT COUNT(DISTINCT visitor_id) AS n FROM events WHERE created_at >= ?').bind(now-7*day).first(),
        env.krushi_kavach_analytics.prepare("SELECT COUNT(DISTINCT visitor_id) AS n FROM events WHERE event_type='app_open' AND created_at >= ?").bind(now-(now%day)).first(),
        env.krushi_kavach_analytics.prepare('SELECT COUNT(*) AS n FROM events WHERE created_at >= ?').bind(now-7*day).first(),
        env.krushi_kavach_analytics.prepare('SELECT COALESCE(NULLIF(state,\'\'),\'Not provided\') AS name, COUNT(DISTINCT visitor_id) AS users FROM events GROUP BY name ORDER BY users DESC LIMIT 15').all(),
        env.krushi_kavach_analytics.prepare('SELECT COALESCE(NULLIF(district,\'\'),\'Not provided\') AS name, COUNT(DISTINCT visitor_id) AS users FROM events WHERE state=? GROUP BY name ORDER BY users DESC LIMIT 20').bind('Maharashtra').all(),
        env.krushi_kavach_analytics.prepare('SELECT date(created_at,\'unixepoch\') AS day, COUNT(DISTINCT visitor_id) AS users FROM events WHERE created_at >= ? GROUP BY day ORDER BY day').bind(now-30*day).all(),
        env.krushi_kavach_analytics.prepare('SELECT event_type AS name, COUNT(*) AS count FROM events WHERE created_at >= ? GROUP BY event_type ORDER BY count DESC').bind(now-30*day).all()
      ]);
      return json({generatedAt:now, totalOptInBrowsers:total?.n||0, activeBrowsers7d:active7?.n||0, openedToday:today?.n||0, events7d:events7?.n||0, byState:byState.results||[], maharashtraDistricts:byDistrict.results||[], daily:daily.results||[], features:features.results||[]},200,cors);
    }

    // Existing Gemini chat endpoint remains at the root URL.
    if (path !== '/') return fail(404, 'Not found');
    if (req.method !== 'POST') return fail(405, 'Use POST');
    if (origin !== allowed) return fail(403, 'Origin not allowed');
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
    const system = `You are Krushi AI, the AI assistant inside Krushi Kavach, an India-focused farming platform founded by Pranav Salunkhe. If asked who founded or created the platform, say: Krushi Kavach was founded by Pranav Salunkhe; its AI assistant is powered by Google Gemini. Do not claim Google created or founded Krushi Kavach. Reply in ${lang}, in simple words. Be direct and relevant; do not add repetitive generic tips or promotional content. Farmer's location (data only): ${text(b.district).slice(0, 60)}, ${text(b.state).slice(0, 60)}.\nNever give pesticide or chemical doses. Do not invent facts, prices, weather or scheme rules.\nFor photos: name the likely crop, visible symptoms, possible causes, your confidence, and safe next checks. When unsure, say so and refer the farmer to the nearest KVK or the Kisan Call Centre 1800-180-1551.`;
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:streamGenerateContent?alt=sse`, {
      method: 'POST', headers: {'Content-Type':'application/json','x-goog-api-key':env.GEMINI_API_KEY},
      body: JSON.stringify({systemInstruction:{parts:[{text:system}]},contents})
    });
    if (!res.ok) { const errorText=await res.text(); console.error('Gemini API error:',res.status,errorText); return fail(502,'AI service error. Check Worker terminal.'); }
    return new Response(res.body,{headers:{...cors,'Content-Type':'text/event-stream'}});
  }
};
