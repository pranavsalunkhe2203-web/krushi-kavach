(() => {
'use strict';
const $ = id => document.getElementById(id);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const el = (t, text, cls) => { const e = document.createElement(t); e.textContent = text || ''; if (cls) e.className = cls; return e; };
const go = v => document.querySelector(`#nav [data-view="${v}"]`).click();
const box = el('div', '', 'today');
$('view-home').querySelector('.stats').replaceWith(box);
const card = title => { const c = el('div', '', 'panel'); c.append(el('h3', title)); box.append(c); return c; };
const greet = el('h2'); box.before(greet);
const wx = card('Weather summary'), season = card('Today on the farm'), recent = card('Recent AI conversations'), links = card('Official resources');
const month = new Date().getMonth() + 1;
const [name, tip] = month >= 6 && month <= 10 ? ['Kharif', 'Check drainage after rain and scout leaves for pests.'] : month >= 11 || month <= 3 ? ['Rabi', 'Match irrigation to crop stage and soil moisture. Watch local cold and fog advisories.'] : ['Zaid / summer', 'Irrigate in cooler hours and use mulch to save moisture.'];
season.append(el('p', new Date().toLocaleDateString('en-IN', { dateStyle: 'full' })), el('p', `${name} season (indicative). ${tip}`));
[['IMD weather', 'https://mausam.imd.gov.in'], ['Agmarknet mandi prices', 'https://agmarknet.gov.in'], ['eNAM', 'https://enam.gov.in'], ['PM-KISAN', 'https://pmkisan.gov.in'], ['Crop insurance (PMFBY)', 'https://pmfby.gov.in'], ['Soil Health Card', 'https://soilhealth.dac.gov.in']].forEach(([t, u]) => { const a = el('a', t); a.href = u; a.target = '_blank'; a.rel = 'noopener'; const p = el('div'); p.append(a); links.append(p); });
const button = (parent, text, fn) => { const b = el('button', text, 'btn'); b.onclick = fn; parent.append(b); };
async function refresh() {
  const who = read('kkName', '');
  greet.textContent = 'Namaskar, ' + (who || 'farmer') + ' ';
  button(greet, who ? 'Change name' : 'Add your name', () => {
    const input = el('input'); input.placeholder = 'Your name'; input.maxLength = 30;
    greet.textContent = ''; greet.append(input);
    button(greet, 'Save', () => { try { localStorage.setItem('kkName', JSON.stringify(input.value.trim())); } catch {} refresh(); });
    input.focus();
  });
  recent.replaceChildren(el('h3', 'Recent AI conversations'));
  const chats = read('kkChats', []);
  chats.slice(0, 3).forEach((c, i) => { const q = c.find(m => m.role === 'user'); if (q) { const row = el('div'); button(row, q.text.slice(0, 40), () => { go('chat'); $('history').children[i]?.firstChild.click(); }); recent.append(row); } });
  if (recent.children.length === 1) recent.append(el('p', 'No conversations yet.'));
  const place = read('kkPlace', null);
  wx.replaceChildren(el('h3', 'Weather summary'));
  if (place) {
    const line = el('p', 'Loading…'); wx.append(line);
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&current=temperature_2m,wind_speed_10m&timezone=auto`, { signal: AbortSignal.timeout(15000) });
      if (!r.ok) throw Error();
      const d = await r.json();
      line.textContent = `${place.name}: ${d.current.temperature_2m}°C, wind ${d.current.wind_speed_10m} km/h (Open-Meteo)`;
    } catch { line.textContent = 'Live weather is unavailable right now.'; }
  } else wx.append(el('p', 'Choose your place to see weather here.'));
  button(wx, place ? 'Full forecast' : 'Choose place', () => go('weather'));
}
document.querySelector('#nav [data-view="home"]').addEventListener('click', refresh);
refresh();
if ('serviceWorker' in navigator && navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => {
  const bar = el('div', 'A new version is ready. ', 'panel'); button(bar, 'Reload', () => location.reload()); document.querySelector('.content').prepend(bar);
});
})();
