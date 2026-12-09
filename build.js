// Static site generator: reads /content (edited by the CMS) and writes /dist.
const fs = require('fs'), path = require('path');
const root = __dirname, dist = path.join(root, 'dist');
const rd = f => { try { return JSON.parse(fs.readFileSync(path.join(root, 'content', f), 'utf8')); } catch (e) { console.error('Cannot read content/' + f + ': ' + e.message); process.exit(1); } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const md = t => String(t || '').split(/\n{2,}/).map(b => b.trim()).filter(Boolean).map(b => b.startsWith('### ') ? '<h3>' + esc(b.slice(4)) + '</h3>' : '<p>' + esc(b).replace(/\n/g, '<br>') + '</p>').join('');
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const CATS = ['Events', 'Portraits', 'Family', 'Business', 'Sports', 'Kids', 'Video', 'Other'];

const site = rd('site.json'), home = rd('home.json'), about = rd('about.json'), pricing = rd('pricing.json'),
  contact = rd('contact.json'), seo = rd('seo.json'), pf = rd('portfolio.json');
const pdir = path.join(root, 'content', 'projects');
const projects = (fs.existsSync(pdir) ? fs.readdirSync(pdir).filter(f => f.endsWith('.json')) : []).map(f => {
  const p = JSON.parse(fs.readFileSync(path.join(pdir, f), 'utf8'));
  p.category = CATS.includes(p.category) ? p.category : 'Other';
  p.gallery = (p.gallery || []).map(g => (typeof g === 'string' ? g : g && g.image)).filter(Boolean);
  return p;
}).sort((a, b) => (a.order == null ? 999 : a.order) - (b.order == null ? 999 : b.order) || String(a.title).localeCompare(String(b.title)));

const img = (src, alt, cls) => src ? `<img${cls ? ` class="${cls}"` : ''} src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async">` : '';
const tag = Object.fromEntries((pf.taglines || []).map(t => [t.category, t.tagline]));
const url = (site.url || '').replace(/\/$/, '');
const abs = p => !p ? '' : /^https?:/.test(p) ? p : url + p;
const num = n => String(n).padStart(2, '0');
const byCat = c => projects.filter(p => p.category === c);
const featured = projects.filter(p => p.featured).slice(0, 6);

const hero = home.hero_video
  ? `<video class="bg" src="${esc(home.hero_video)}" ${home.hero_image ? `poster="${esc(home.hero_image)}"` : ''} autoplay muted loop playsinline preload="metadata"></video>`
  : home.hero_image ? `<img class="bg" src="${esc(home.hero_image)}" alt="" fetchpriority="high">` : '<div class="bg ph"></div>';

const sameAs = [contact.instagram_url, ...(contact.other_links || []).map(l => l.url)].filter(Boolean);
const ld = { '@context': 'https://schema.org', '@type': 'Photographer', name: site.name, url, description: seo.description,
  address: { '@type': 'PostalAddress', addressLocality: site.city, addressRegion: site.region, addressCountry: 'CA' },
  areaServed: [site.city, 'Toronto', 'Greater Toronto Area'], founder: { '@type': 'Person', name: site.owner }, sameAs };
if (contact.email) ld.email = contact.email;
if (seo.og_image) ld.image = abs(seo.og_image);

const catRows = CATS.map((c, i) => `<button class="row" data-open="g-${slug(c)}"><span class="mono n">${num(i + 1)} /</span><h3>${esc(c)}</h3><span class="mono t">${esc(tag[c] || '')} · ${byCat(c).length}</span></button>`).join('');
const dialogs = CATS.map(c => {
  const list = byCat(c);
  const body = list.length ? list.map(p => `<article><h3>${esc(p.title)}</h3>${p.description ? `<p>${esc(p.description)}</p>` : ''}<div class="grid">${img(p.cover, p.title, 'zoom')}${p.gallery.filter(g => g !== p.cover).map(g => img(g, p.title, 'zoom')).join('')}${p.video ? `<video controls preload="none" playsinline src="${esc(p.video)}" ${p.cover ? `poster="${esc(p.cover)}"` : ''}></video>` : ''}</div></article>`).join('') : '<p class="mute">New work for this category is coming soon.</p>';
  return `<dialog class="gal" id="g-${slug(c)}" data-lenis-prevent aria-label="${esc(c)}"><button class="close mono" data-close>Close ×</button><h2>${esc(c)}</h2>${body}</dialog>`;
}).join('');

const feat = featured.length ? `<section id="featured"><span class="lab mono"><b>01 /</b> [ ${esc(home.featured_heading)} ]</span><div class="feat">${featured.map(p => `<button class="card" data-open="g-${slug(p.category)}">${p.cover ? img(p.cover, p.title) : '<div class="ph"></div>'}<span class="mono">${esc(p.category)}</span><h3>${esc(p.title)}</h3></button>`).join('')}</div></section>` : '';

const packages = (pricing.packages || []).map(p => `<div class="pk"><h4>${esc(p.name)}</h4><strong class="mono">${esc(p.price || pricing.empty_price_text)}</strong>${p.description ? `<p>${esc(p.description)}</p>` : ''}${(p.includes || []).length ? `<ul>${p.includes.map(i => `<li>${esc(typeof i === 'string' ? i : i.item)}</li>`).join('')}</ul>` : ''}</div>`).join('');
const equip = (about.equipment || []).map(i => `<li>${esc(typeof i === 'string' ? i : i.item)}</li>`).join('');
const types = (contact.shoot_types || []).map(t => `<option>${esc(typeof t === 'string' ? t : t.type)}</option>`).join('');
const links = [{ label: 'Instagram', url: contact.instagram_url, text: contact.instagram_handle }, ...(contact.other_links || []).map(l => ({ label: l.label, url: l.url, text: l.label }))].filter(l => l.url);

const page = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>${esc(seo.title)}</title>
<meta name="description" content="${esc(seo.description)}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#070707">
<link rel="canonical" href="${esc(url)}/">
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(seo.title)}"><meta property="og:description" content="${esc(seo.description)}"><meta property="og:url" content="${esc(url)}/">
${seo.og_image ? `<meta property="og:image" content="${esc(abs(seo.og_image))}"><meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=IBM+Plex+Mono:wght@400;500&family=Instrument+Sans:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/main.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head><body>
<a class="skip" href="#work">Skip to content</a>
<div id="intro" role="status"><div class="n" id="cnt">00</div><button class="mono" id="skip">Skip intro</button></div>
<header><a href="#top" class="mono">${esc(site.name)}</a><span class="mono" id="tc">TC 00:00:00:00 · 24 FPS</span>
<nav class="mono" aria-label="Main"><a href="#work">Work</a><a href="#about">About</a><a href="#pricing">Pricing</a><a href="#contact">Contact</a></nav></header>
<main id="top">
<div class="hero">${hero}<div class="shade"></div><div class="bars t"></div><div class="bars b"></div>
<h1 class="wm" aria-label="${esc(site.name)}"><span><i>${esc(home.wordmark_line_1)}</i></span><span><i>${esc(home.wordmark_line_2)}</i></span></h1>
<div class="sub mono"><span>${esc(home.tagline)}</span><span><a href="#work">${esc(home.cta_secondary)}</a> &nbsp;/&nbsp; <a href="#contact">${esc(home.cta_primary)}</a></span></div></div>

<section class="intro"><span class="lab mono"><b>→</b> [ ${esc(home.lets_create_label)} ]</span><h2>${esc(home.headline)}</h2><p class="lead">${esc(home.intro)}</p></section>
${feat}
<section id="work"><span class="lab mono"><b>${featured.length ? '02' : '01'} /</b> [ ${esc(pf.heading)} ]</span><p class="mute">${esc(pf.label)}</p><div class="rows">${catRows}</div></section>

<section id="services"><span class="lab mono"><b>→</b> [ ${esc(home.services_heading)} ]</span><div class="svc">${(home.services || []).map((s, i) => `<div><span class="mono n">${num(i + 1)} /</span><h4>${esc(s.title)}</h4><p>${esc(s.text)}</p></div>`).join('')}</div></section>

<section id="about"><span class="lab mono"><b>→</b> [ About ]</span><div class="about">
<div class="port">${about.portrait ? img(about.portrait, site.owner) : '<div class="ph"></div>'}</div>
<div><h2>${esc(about.heading)}</h2>${md(about.bio)}<h4 class="mono">${esc(about.equipment_heading)}</h4><ul class="eq">${equip}</ul><p><a class="btn" href="#contact">${esc(about.cta_label)}</a></p></div></div></section>

<section id="pricing"><span class="lab mono"><b>→</b> [ ${esc(pricing.heading)} ]</span><p class="mute">${esc(pricing.note)}</p><div class="price">${packages}</div></section>

<section id="process"><span class="lab mono"><b>→</b> [ ${esc(home.process_heading)} ]</span><div class="svc">${(home.steps || []).map((s, i) => `<div><span class="mono n">${num(i + 1)} /</span><h4>${esc(s.title)}</h4><p>${esc(s.text)}</p></div>`).join('')}</div></section>

<section id="contact"><span class="lab mono"><b>→</b> [ Contact ]</span><h2 class="big">${esc(contact.heading)}</h2><p class="lead">${esc(contact.intro)}</p>
<div class="ct">${contact.email ? `<a href="mailto:${esc(contact.email)}"><span class="mono">01 / Email</span><span>${esc(contact.email)}</span></a>` : ''}
${links.map((l, i) => `<a href="${esc(l.url)}" rel="noopener" target="_blank"><span class="mono">${num(i + 1 + (contact.email ? 1 : 0))} / ${esc(l.label)}</span><span>${esc(l.text)}</span></a>`).join('')}
<div><span class="mono">${num(links.length + 1 + (contact.email ? 1 : 0))} / Location</span><span>${esc(contact.location)}</span></div></div>
<form id="bf" name="booking" method="POST" action="/thanks/" data-netlify="true" netlify-honeypot="bot-field">
<input type="hidden" name="form-name" value="booking"><p hidden><label>Leave empty <input name="bot-field"></label></p>
<label>Name<input name="name" required autocomplete="name"></label><label>Email<input type="email" name="email" required autocomplete="email"></label>
<label>Type of shoot<select name="type">${types}</select></label><label>Date (if you know it)<input name="date"></label>
<label class="f">Message<textarea name="message" rows="4" required></textarea></label>
<button class="btn" type="submit">${esc(contact.button_label)}</button><p class="ok" id="ok" hidden>${esc(contact.success_message)}</p><p class="err" id="err" hidden>Something went wrong. Please email or message me on Instagram instead.</p></form></section>
</main>
<footer class="mono"><span>© ${new Date().getFullYear()} ${esc(site.name)}</span><span>${esc(site.location_line)}</span><span>${esc(site.footer_note)}</span><span><button data-open="d-privacy">Privacy</button> · <button data-open="d-terms">Terms</button></span></footer>
${dialogs}
<dialog class="gal txt" id="d-privacy" data-lenis-prevent><button class="close mono" data-close>Close ×</button><h2>Privacy</h2>${md(site.privacy_text)}</dialog>
<dialog class="gal txt" id="d-terms" data-lenis-prevent><button class="close mono" data-close>Close ×</button><h2>Terms</h2>${md(site.terms_text)}</dialog>
<dialog id="lb"><img alt=""></dialog>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></script>
<script src="/js/main.js"></script>
</body></html>`;

fs.rmSync(dist, { recursive: true, force: true });
fs.cpSync(path.join(root, 'static'), dist, { recursive: true });
fs.writeFileSync(path.join(dist, 'index.html'), page);
fs.mkdirSync(path.join(dist, 'thanks'), { recursive: true });
fs.writeFileSync(path.join(dist, 'thanks', 'index.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Thank you | ${esc(site.name)}</title><link rel="stylesheet" href="/css/main.css"></head><body class="thanks"><main><h2 class="big">Thank you.</h2><p class="lead">${esc(contact.success_message)}</p><p><a class="btn" href="/">Back to the site</a></p></main></body></html>`);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${url}/sitemap.xml\n`);
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url></urlset>\n`);
console.log(`Built ${projects.length} project(s) → dist/`);
