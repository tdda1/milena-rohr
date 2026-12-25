/* Coloca na página o que foi publicado pelo painel. Sem publicação, sem rede ou sem base, fica o conteúdo original. */
(() => {
const B = window.LINKS_BASE || {}, painel = new URLSearchParams(location.search).has('painel');
const todos = (window.LINKS_CAMPOS || []).flatMap(g => g.campos), $$ = s => s ? [...document.querySelectorAll(s)] : [];
const fotos = `${B.url}/storage/v1/object/public/fotos/${B.pagina}/`, GUARDA = 'publicado-' + B.pagina;
const linkBom = v => typeof v === 'string' && /^(https:\/\/[^\s]+\.[^\s]+|mailto:[^\s]+@[^\s]+|tel:\+?[\d\s()-]+)$/i.test(v);
const fotoBoa = v => typeof v === 'string' && (B.url && v.startsWith(fotos) || (painel || B.demo) && /^data:image\/jpeg;base64,/.test(v));
const no = (e, parte) => { const t = [...e.childNodes].filter(n => n.nodeType === 3 && n.data.trim()); return parte === 'primeiro' ? t[0] : t[t.length - 1]; };
const cada = { // le: o valor que está na página · poe: troca
  texto: { le: c => c.el[0] ? (c.parte ? no(c.el[0], c.parte).data : c.el[0].textContent).replace(/\s+/g, ' ').trim() : '',
    poe(c, v) { if (typeof v !== 'string') return; c.el.forEach(e => { if (!c.parte) return e.textContent = v; const n = c.nos.get(e); n.data = (/^\s/.test(n.data) ? ' ' : '') + v; }); } },
  // a frase acende palavra por palavra: as palavras novas entram nos mesmos lugares animados
  frase: { le: c => [...c.el[0].querySelectorAll('.p')].map(p => p.textContent).filter(Boolean).join(' '),
    poe(c, v) { if (typeof v !== 'string') return; const p = [...c.el[0].querySelectorAll('.p')], w = v.trim().split(/\s+/), n = Math.min(p.length, w.length); p.forEach((s, i) => s.textContent = i < n ? w.slice(Math.round(i * w.length / n), Math.round((i + 1) * w.length / n)).join(' ') : ''); } },
  link: { le: c => c.el[0].getAttribute('href'), poe(c, v) { if (linkBom(v)) c.el.forEach(e => e.href = v); } },
  foto: { le: c => c.el[0].getAttribute('src'), poe(c, v) { if (!fotoBoa(v) && v !== c.original) return; c.el.forEach(e => { if (e.getAttribute('src') !== v) e.src = v; e.alt = v === c.original ? c.altOriginal : c.alt || ''; }); } },
  mostra: { le: () => true, poe(c, v) { [...c.el, ...c.junto].forEach(e => e.style.display = v === false ? 'none' : ''); } },
  ordem: { le: c => c.itens.map(i => ({ id: i.id, ver: true })),
    poe(c, v) { if (!Array.isArray(v)) return; const pai = c.el[0]; v.forEach(x => { const i = c.itens.find(y => y.id === (x && x.id)); if (!i) return; pai.append(i.e); [i.e, ...i.junto].forEach(e => e.style.display = x.ver === false ? 'none' : ''); }); } },
  lista: { le: c => [...c.el[0].children].map(a => ({ t: a.firstChild.data.trim(), s: a.querySelector('small').textContent, u: a.getAttribute('href') })),
    poe(c, v) { if (!Array.isArray(v)) return; c.el[0].replaceChildren(...v.slice(0, 12).filter(x => x && x.t && linkBom(x.u)).map(x => { const a = document.createElement('a'), s = document.createElement('small'); a.href = x.u; a.target = '_blank'; a.rel = 'noopener'; a.append(String(x.t) + ' '); s.textContent = String(x.s || ''); a.append(s); return a; })); } }
};
// os lugares são achados uma vez só, antes de qualquer troca
todos.forEach(c => {
  c.tipo = c.tipo || 'texto'; c.el = $$(c.tipo === 'ordem' ? c.pai : c.sel);
  if (c.itens) c.itens.forEach(i => { i.e = document.querySelector(i.sel); const j = $$(i.junto); i.junto = j; }); if (c.tipo === 'mostra') c.junto = $$(c.junto);
  if (c.parte) c.nos = new Map(c.el.map(e => [e, no(e, c.parte)]));
});
todos.forEach(c => { c.original = cada[c.tipo].le(c); if (c.tipo === 'foto') c.altOriginal = c.el[0].alt; });
let antes = {};
function aplica(conteudo) {
  const d = conteudo && typeof conteudo === 'object' ? conteudo : {}; let mudou = false;
  todos.forEach(c => { const v = d[c.id] === undefined ? c.original : d[c.id], j = JSON.stringify(v); if ((antes[c.id] === undefined ? JSON.stringify(c.original) : antes[c.id]) === j) return; antes[c.id] = j; mudou = true; cada[c.tipo].poe(c, v); });
  if (mudou) requestAnimationFrame(() => { dispatchEvent(new Event('resize')); if (window.ScrollTrigger) ScrollTrigger.refresh(); });
}
window.LINKS = { aplica, campos: todos, linkBom };
if (painel) return;
if (B.demo) try { aplica(JSON.parse(localStorage.getItem('demo-' + B.pagina)).conteudo); } catch (e) {}
if (!B.url) return;
try { aplica(JSON.parse(localStorage.getItem(GUARDA))); } catch (e) {}
fetch(`${B.url}/rest/v1/paginas?pagina=eq.${encodeURIComponent(B.pagina)}&select=conteudo`, { headers: { apikey: B.chave }, cache: 'no-store' })
  .then(r => r.ok ? r.json() : Promise.reject()).then(l => { if (!l[0]) return; aplica(l[0].conteudo); try { localStorage.setItem(GUARDA, JSON.stringify(l[0].conteudo)); } catch (e) {} }).catch(() => {});
})();
