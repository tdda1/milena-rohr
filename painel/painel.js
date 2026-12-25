(() => {
const B = window.LINKS_BASE, $ = s => document.querySelector(s), corpo = document.body, mesa = $('#mesa'), nota = $('#nota'), quadro = $('#quadro'), publicar = $('#publicar'), descarta = $('#descarta');
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, copia = o => JSON.parse(JSON.stringify(o)), igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const SESSAO = 'acesso-' + B.pagina, RASCUNHO = 'rascunho-' + B.pagina;
const guarda = { le(s, k) { try { return JSON.parse(s.getItem(k)); } catch (e) { return null; } }, poe(s, k, v) { try { v == null ? s.removeItem(k) : s.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
let acesso = guarda.le(sessionStorage, SESSAO), publicado = {}, d = {}, campos = [], grupos = [], L = null, modo = 'entrar', ocupado = false;
const diz = (t, ruim) => { nota.textContent = t; nota.classList.toggle('ruim', !!ruim); };

/* ---------- base ---------- */
class Falha extends Error { constructor(st, cod) { super(cod || 'falha'); this.st = st; this.cod = cod; } }
async function chama(caminho, { metodo = 'GET', corpo: c, cab = {}, livre } = {}) {
  if (B.demo) return demo(caminho, metodo, c);
  if (!livre) await renova();
  let r; try { r = await fetch(B.url + caminho, { method: metodo, cache: 'no-store', headers: { apikey: B.chave, ...(livre ? {} : { Authorization: 'Bearer ' + acesso.token }), ...(c && !(c instanceof Blob) ? { 'Content-Type': 'application/json' } : {}), ...cab }, body: c ? c instanceof Blob ? c : JSON.stringify(c) : undefined }); }
  catch (e) { throw new Falha(0); }
  const j = await r.json().catch(() => null); if (!r.ok) throw new Falha(r.status, j && (j.error_code || j.code || j.error)); return j;
}
// demonstração: responde como a base, guardando só neste aparelho
const DEMO = 'demo-' + B.pagina;
function demo(caminho, metodo, c) {
  const g = guarda.le(localStorage, DEMO) || { conteudo: {}, versoes: [] };
  if (caminho.startsWith('/rest/v1/donos')) return [{ pagina: B.pagina }];
  if (caminho.startsWith('/rest/v1/versoes')) return g.versoes;
  if (metodo !== 'PATCH') return caminho.startsWith('/rest/v1/paginas') ? [{ conteudo: g.conteudo }] : null;
  const n = { conteudo: c.conteudo, versoes: [{ conteudo: g.conteudo, guardado_em: new Date().toISOString() }, ...g.versoes].slice(0, 5) };
  if (!guarda.poe(localStorage, DEMO, n) && !guarda.poe(localStorage, DEMO, { ...n, versoes: [] })) throw new Falha(507);
  return [{ conteudo: c.conteudo }];
}
const recebe = j => { acesso = { token: j.access_token, renova: j.refresh_token, ate: Date.now() + (j.expires_in || 3600) * 1000 }; guarda.poe(sessionStorage, SESSAO, acesso); };
let renovando = null;
function renova() {
  if (!acesso) throw new Falha(401); if (acesso.ate - Date.now() > 60000) return;
  return renovando = renovando || chama('/auth/v1/token?grant_type=refresh_token', { metodo: 'POST', corpo: { refresh_token: acesso.renova }, livre: true }).then(recebe, e => { throw e.st ? new Falha(401) : e; }).finally(() => renovando = null);
}
const explica = e => !e.st ? 'Sem conexão. Suas alterações continuam aqui; tente de novo.' : e.st === 401 ? 'Seu acesso expirou. Entre de novo; suas alterações continuam guardadas.' : e.st === 403 ? 'Este acesso não pode alterar esta página.' : e.st === 507 ? 'A demonstração guarda poucas fotos. Volte uma delas para a original e tente de novo.' : e.st === 429 ? 'Muitas tentativas. Espere um minuto e tente de novo.' : 'Não consegui agora. Tente de novo em instantes.';

/* ---------- entrar ---------- */
const eaviso = $('#eaviso'), ebotao = $('#ebotao'), email = $('#email'), senha = $('#senha');
function tela(m) {
  modo = m; const nova = m === 'nova'; $('#entrar').hidden = m === 'mesa'; mesa.hidden = m !== 'mesa'; eaviso.textContent = '';
  $('#etitulo').textContent = nova ? 'Escolha a sua senha.' : 'Sua página, do seu jeito.'; $('#etexto').textContent = nova ? 'Use pelo menos 10 caracteres.' : 'Entre para trocar textos, fotos e links.';
  $('#lemail').hidden = $('#esqueci').hidden = nova; $('#rsenha').textContent = nova ? 'Nova senha' : 'Senha'; senha.autocomplete = nova ? 'new-password' : 'current-password'; ebotao.textContent = nova ? 'Salvar a senha' : 'Entrar'; senha.value = '';
  if (B.demo) { $('#etexto').textContent = 'Demonstração. O que você trocar aparece só neste aparelho.'; $('#lemail').hidden = $('#esqueci').hidden = senha.parentNode.hidden = true; ebotao.textContent = 'Abrir a demonstração'; }
}
$('#fentrar').onsubmit = async e => {
  e.preventDefault(); if (ocupado) return; eaviso.textContent = '';
  if (B.demo) return abre();
  if (!B.url) return eaviso.textContent = 'O painel ainda não foi ligado.';
  if (modo === 'nova') { if (senha.value.length < 10) return eaviso.textContent = 'A senha precisa de pelo menos 10 caracteres.'; }
  else if (!email.value.trim() || !senha.value) return eaviso.textContent = 'Preencha o e-mail e a senha.';
  ocupado = ebotao.disabled = true;
  try {
    if (modo === 'nova') await chama('/auth/v1/user', { metodo: 'PUT', corpo: { password: senha.value } });
    else recebe(await chama('/auth/v1/token?grant_type=password', { metodo: 'POST', corpo: { email: email.value.trim(), password: senha.value }, livre: true }));
    await abre();
  } catch (x) { eaviso.textContent = x.st === 400 ? 'E-mail ou senha não conferem.' : x.cod === 'weak_password' ? 'Escolha uma senha mais forte.' : x.cod === 'same_password' ? 'Use uma senha diferente da anterior.' : explica(x); }
  ocupado = ebotao.disabled = false;
};
$('#esqueci').onclick = async () => {
  if (!B.url) return eaviso.textContent = 'O painel ainda não foi ligado.'; if (!email.value.trim()) { eaviso.textContent = 'Escreva o seu e-mail primeiro.'; return email.focus(); }
  try { await chama('/auth/v1/recover?redirect_to=' + encodeURIComponent(location.origin + location.pathname), { metodo: 'POST', corpo: { email: email.value.trim() }, livre: true }); eaviso.textContent = 'Se este e-mail tiver acesso, o link para trocar a senha chega em alguns minutos.'; } catch (x) { eaviso.textContent = explica(x); }
};
$('#sair').onclick = () => { if (acesso) chama('/auth/v1/logout', { metodo: 'POST' }).catch(() => {}); acesso = null; guarda.poe(sessionStorage, SESSAO, null); tela('entrar'); };

/* ---------- abrir a mesa ---------- */
async function abre() {
  const pg = encodeURIComponent(B.pagina), meu = await chama(`/rest/v1/donos?pagina=eq.${pg}&select=pagina`);
  if (!meu.length) throw new Falha(403);
  const l = await chama(`/rest/v1/paginas?pagina=eq.${pg}&select=conteudo`); publicado = l[0] && l[0].conteudo || {};
  if (!L) await new Promise((ok, no) => { quadro.onload = () => { L = quadro.contentWindow.LINKS; L ? ok() : no(new Falha(500)); }; quadro.src = '../index.html?painel#parado'; });
  campos = L.campos; grupos = quadro.contentWindow.LINKS_CAMPOS;
  const r = guarda.le(localStorage, RASCUNHO); d = r || copia(publicado); tela('mesa'); desenha(); mostra(); diz(r ? 'Você tem alterações que ainda não foram publicadas.' : 'Tudo publicado.');
}

/* ---------- editar ---------- */
const valor = c => d[c.id] === undefined ? c.original : d[c.id];
let espera; const mostra = () => { clearTimeout(espera); espera = setTimeout(() => L.aplica(copia(d)), 150); estado(); };
const estado = () => { const m = !igual(ordena(d), ordena(publicado)); publicar.disabled = !m || ocupado; descarta.hidden = !m; return m; };
const ordena = o => Object.keys(o).sort().map(k => [k, o[k]]);
function poe(c, v) {
  if (igual(v, c.original)) delete d[c.id]; else d[c.id] = v;
  const m = estado(); mostra(); const ok = guarda.poe(localStorage, RASCUNHO, m ? d : null);
  diz(!m ? 'Tudo publicado.' : ok ? 'Alterações ainda não publicadas.' : 'Alterações ainda não publicadas. Publique antes de fechar.');
}
const limite = c => c.max || Math.round(String(c.original).length * 1.4) + 8;
function erroDe(c) {
  const v = valor(c);
  if (c.tipo === 'texto' || c.tipo === 'frase') return !String(v).trim() ? 'Não deixe em branco.' : v !== c.original && v.length > limite(c) ? 'Texto longo demais para este lugar.' : '';
  if (c.tipo === 'link') return L.linkBom(v) ? '' : 'Cole o endereço completo, começando com https://';
  if (c.tipo === 'lista') return v.every(x => x.t.trim() && L.linkBom(x.u)) ? '' : 'Todo link precisa de nome e de endereço começando com https://';
  return '';
}
function linha(rotulo, v, muda, { linhas, url } = {}) {
  const l = el('label', '', rotulo), i = el(linhas ? 'textarea' : 'input'); if (linhas) i.rows = linhas; else { i.type = 'text'; if (url) { i.inputMode = 'url'; i.autocapitalize = 'none'; i.spellcheck = false; } }
  i.value = v; i.oninput = () => muda(linhas ? i.value.replace(/\s*\n\s*/g, ' ') : i.value); l.append(i); return l;
}
const url = v => { v = v.trim(); return v && !/^[a-z]+:/i.test(v) && /^[^\s@]+\.[^\s]+$/.test(v) ? 'https://' + v : v; };
const SETA = { sobe: 'M10 16V4M5 9l5-5 5 5', desce: 'M10 4v12M5 11l5 5 5-5' };
function seta(q, nome, fora, faz) { const b = el('button', 'seta'); b.type = 'button'; b.disabled = fora; b.setAttribute('aria-label', (q === 'sobe' ? 'Subir ' : 'Descer ') + nome); b.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${SETA[q]}"/></svg>`; b.onclick = faz; return b; }
const faz = {
  texto(c) {
    const caixa = el('div'), dica = el('span', 'dica'), aviso = el('span', 'aviso'), conta = el('span'); let l;
    const ve = () => { const v = String(valor(c)), e = erroDe(c); aviso.textContent = e; l.classList.toggle('ruim', !!e); conta.textContent = c.tipo === 'link' ? '' : limite(c) - v.length < 12 ? `${v.length} de ${limite(c)}` : ''; };
    l = linha(c.nome, valor(c), v => { poe(c, c.tipo === 'link' ? url(v) : v); ve(); }, { linhas: c.linhas, url: c.tipo === 'link' }); l.querySelector('input,textarea').dataset.campo = c.id; dica.append(aviso, conta); caixa.append(l, dica); ve(); return caixa;
  },
  mostra(c) { const l = el('label', 'troca'), i = el('input'); i.type = 'checkbox'; i.checked = valor(c) !== false; i.dataset.campo = c.id; i.onchange = () => poe(c, i.checked); l.append(i, c.nome); return l; },
  ordem(c) {
    const caixa = el('div', 'itens');
    const pinta = foco => {
      const v = copia(valor(c)); caixa.replaceChildren(el('b', '', c.nome), ...v.map((x, i) => {
        const cn = campos.find(k => k.id === `po-${x.id}-nome`), n = cn ? valor(cn) : x.id, li = el('div', 'item'), l = el('label', 'troca'), ck = el('input'); ck.type = 'checkbox'; ck.checked = x.ver !== false; ck.setAttribute('aria-label', 'Mostrar ' + n);
        ck.onchange = () => { v[i].ver = ck.checked; poe(c, v); pinta(); }; l.append(ck, n);
        const move = p => () => { v.splice(i + p, 0, v.splice(i, 1)[0]); poe(c, v); pinta([i + p, p]); }; li.append(l, seta('sobe', n, !i, move(-1)), seta('desce', n, i === v.length - 1, move(1))); return li; }));
      if (foco) { const s = caixa.querySelectorAll('.item')[foco[0]].querySelectorAll('.seta'), b = s[foco[1] < 0 ? 0 : 1]; (b.disabled ? s[foco[1] < 0 ? 1 : 0] : b).focus(); }
    }; pinta(); return caixa;
  },
  lista(c) {
    const caixa = el('div', 'itens'), aviso = el('p', 'aviso'), ve = () => aviso.textContent = erroDe(c);
    const pinta = () => {
      const v = copia(valor(c)), mais = el('button', 'leve', 'Adicionar um link'); mais.type = 'button'; mais.hidden = v.length >= 12;
      const cada = (x, i) => { const b = el('div', 'bloco'), p = el('div'), t = el('button', 'leve', 'Tirar'); t.type = 'button'; t.setAttribute('aria-label', 'Tirar ' + (x.t || 'este link')); t.onclick = () => { v.splice(i, 1); poe(c, v); pinta(); ve(); };
        p.append(seta('sobe', x.t, !i, () => { v.splice(i - 1, 0, v.splice(i, 1)[0]); poe(c, v); pinta(); }), seta('desce', x.t, i === v.length - 1, () => { v.splice(i + 1, 0, v.splice(i, 1)[0]); poe(c, v); pinta(); }), t);
        const m = k => y => { v[i][k] = k === 'u' ? url(y) : y.slice(0, 60); poe(c, v); ve(); }; b.append(linha('Nome', x.t, m('t')), linha('Texto ao lado', x.s, m('s')), linha('Endereço', x.u, m('u'), { url: true }), p); return b; };
      mais.onclick = () => { v.push({ t: '', s: '', u: 'https://' }); poe(c, v); pinta(); [...caixa.querySelectorAll('.bloco')].pop().querySelector('input').focus(); };
      caixa.replaceChildren(el('b', '', c.nome), ...v.map(cada), mais, aviso);
    }; pinta(); return caixa;
  },
  foto(c) {
    const caixa = el('div', 'foto'), im = el('img'), lado = el('div'), arq = el('input'), b = el('button', 'leve', 'Trocar a foto'), volta = el('button', 'leve', 'Voltar à original'), faixa = el('input'), rot = el('label', '', 'Enquadrar'), aviso = el('p', 'aviso'); let bmp = null;
    im.alt = ''; const pinta = () => { const v = valor(c); im.src = v === c.original ? '../' + v : v; volta.hidden = v === c.original; };
    arq.type = 'file'; arq.accept = 'image/*'; arq.hidden = true; arq.dataset.campo = c.id; b.type = volta.type = 'button'; b.setAttribute('aria-label', 'Trocar: ' + c.nome); faixa.type = 'range'; faixa.min = 0; faixa.max = 100; faixa.value = 30; rot.append(faixa); rot.hidden = true;
    const alvo = c.el[0], refaz = () => { poe(c, recorta(bmp, +alvo.getAttribute('width') || c.w, +alvo.getAttribute('height') || c.h, faixa.value / 100, c.tom)); pinta(); };
    b.onclick = () => arq.click(); volta.onclick = () => { poe(c, c.original); rot.hidden = true; pinta(); }; faixa.oninput = refaz;
    arq.onchange = async () => { const f = arq.files[0]; arq.value = ''; if (!f) return; aviso.textContent = '';
      try { bmp = await le(f); if (Math.min(bmp.width, bmp.height) < 500) return aviso.textContent = 'Esta foto é pequena e vai ficar borrada. Escolha uma maior.'; if (!alvo.getAttribute('width')) { c.w = alvo.naturalWidth || 540; c.h = alvo.naturalHeight || 846; if (c.original !== valor(c)) { c.w = 540; c.h = 846; } } faixa.value = bmp.width / bmp.height > (alvo.getAttribute('width') || c.w) / (alvo.getAttribute('height') || c.h) ? 50 : 30; rot.hidden = false; refaz(); } catch (e) { aviso.textContent = 'Não consegui abrir essa imagem. Tente outra.'; } };
    lado.append(el('b', '', c.nome), b, rot, volta, arq, aviso); caixa.append(im, lado); pinta(); return caixa;
  }
};
faz.frase = faz.link = faz.texto;
const le = f => new Promise((ok, no) => { const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); no(); }; i.src = u; });
// recorta na proporção do lugar e dá à foto o mesmo tom das outras da página
function recorta(i, w, h, pos, tom) {
  const e = Math.min(1, 1100 / Math.max(w, h)) * Math.max(1, Math.min(2, i.width / w, i.height / h)), W = Math.round(Math.min(w * e, 1100)), H = Math.round(W * h / w), k = Math.max(W / i.width, H / i.height), lw = i.width * k, lh = i.height * k, q = document.createElement('canvas'), g = q.getContext('2d', { willReadFrequently: true });
  q.width = W; q.height = H; const meio = lw - W > 1 && lh - H <= 1; g.drawImage(i, -(lw - W) * (meio ? pos : .5), -(lh - H) * (meio ? .5 : pos), lw, lh);
  if (tom) { const p = g.getImageData(0, 0, W, H), a = p.data, t = tom === 'quente' ? [1.0, .945, .82] : [1, 1, 1]; for (let n = 0; n < a.length; n += 4) { const l = .299 * a[n] + .587 * a[n + 1] + .114 * a[n + 2]; a[n] = l * t[0]; a[n + 1] = l * t[1]; a[n + 2] = l * t[2]; } g.putImageData(p, 0, 0); }
  return q.toDataURL('image/jpeg', .86);
}
function desenha() {
  $('#editor').replaceChildren(...grupos.map((g, n) => {
    const t = el('details'), c = el('div', 'campos'); t.name = 'grupo'; t.append(el('summary', '', g.grupo), c); if (!n) t.open = true;
    g.campos.forEach(k => { if (k.sub) c.append(el('p', 'sub', k.sub)); c.append(faz[k.tipo](k)); });
    t.ontoggle = () => { if (t.open) rola(g.vai); }; return t; }), versoes());
}
// publicações anteriores: trazer de volta só muda o rascunho; a página muda quando ela publica
function versoes() {
  const t = el('details'), c = el('div', 'campos'); t.name = 'grupo'; t.append(el('summary', '', 'Versões anteriores'), c);
  const traz = (nome, v) => { const l = el('div', 'item'), b = el('button', 'leve', 'Trazer de volta'); b.type = 'button'; b.setAttribute('aria-label', 'Trazer de volta: ' + nome); b.onclick = () => { d = copia(v); const m = estado(); guarda.poe(localStorage, RASCUNHO, m ? d : null); desenha(); mostra(); $('#editor').scrollTop = 0; diz(m ? 'Versão trazida de volta. Confira e publique.' : 'Tudo publicado.'); }; l.append(el('span', 'troca', nome), b); return l; };
  t.ontoggle = async () => {
    if (!t.open) return; c.textContent = 'Buscando.'; let l;
    try { l = await chama(`/rest/v1/versoes?pagina=eq.${encodeURIComponent(B.pagina)}&select=conteudo,guardado_em&order=id.desc&limit=10`); } catch (e) { return c.textContent = explica(e); }
    const q = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }), i = el('div', 'itens'); i.append(...l.filter(x => Object.keys(x.conteudo).length).map(x => traz('Até ' + q.format(new Date(x.guardado_em)), x.conteudo)), traz('Como a página nasceu', {})); c.replaceChildren(i);
  }; return t;
}
const rola = s => { try { const w = quadro.contentWindow, e = w.document.querySelector(s); if (e && e.offsetHeight) w.scrollTo({ top: s === '#inicio' ? 0 : e.getBoundingClientRect().top + w.scrollY - 40, behavior: 'instant' }); } catch (e) {} };
document.querySelectorAll('[data-aba]').forEach(b => { if (b !== mesa) b.onclick = () => { mesa.dataset.aba = b.dataset.aba; document.querySelectorAll('nav [data-aba]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (b.dataset.aba === 'ver') { const a = [...document.querySelectorAll('details')].findIndex(x => x.open); requestAnimationFrame(() => { quadro.contentWindow.dispatchEvent(new Event('resize')); setTimeout(() => rola(grupos[Math.max(a, 0)].vai), 200); }); } }; });
let certeza; descarta.onclick = () => {
  if (!certeza) { descarta.textContent = 'Descartar mesmo?'; certeza = setTimeout(() => { certeza = null; descarta.textContent = 'Descartar'; }, 4000); return; }
  clearTimeout(certeza); certeza = null; descarta.textContent = 'Descartar'; d = copia(publicado); guarda.poe(localStorage, RASCUNHO, null); desenha(); mostra(); diz('Tudo publicado.');
};

/* ---------- publicar ---------- */
publicar.onclick = async () => {
  const ruim = campos.find(c => d[c.id] !== undefined && erroDe(c));
  if (ruim) { const g = grupos.findIndex(x => x.campos.includes(ruim)), t = document.querySelectorAll('details')[g]; t.open = true; const i = t.querySelector(`[data-campo="${ruim.id}"]`) || t.querySelector('.bloco input'); if (i) i.focus(); return diz(`${ruim.nome}: ${erroDe(ruim)}`, true); }
  ocupado = true; publicar.disabled = true; publicar.textContent = 'Publicando'; mesa.inert = true; diz('Publicando a sua página.');
  try {
    for (const c of campos) if (!B.demo && c.tipo === 'foto' && /^data:/.test(d[c.id] || '')) {
      const nome = `${B.pagina}/${c.id}-${crypto.randomUUID()}.jpg`, bin = Uint8Array.from(atob(d[c.id].split(',')[1]), x => x.charCodeAt(0));
      await chama('/storage/v1/object/fotos/' + nome, { metodo: 'POST', corpo: new Blob([bin], { type: 'image/jpeg' }), cab: { 'Content-Type': 'image/jpeg', 'cache-control': 'max-age=31536000' } }); d[c.id] = `${B.url}/storage/v1/object/public/fotos/${nome}`; guarda.poe(localStorage, RASCUNHO, d);
    }
    const l = await chama(`/rest/v1/paginas?pagina=eq.${encodeURIComponent(B.pagina)}&select=conteudo`, { metodo: 'PATCH', corpo: { conteudo: d }, cab: { Prefer: 'return=representation' } }); if (!l || !l.length) throw new Falha(403);
    publicado = copia(d); guarda.poe(localStorage, RASCUNHO, null); diz(B.demo ? 'Publicado na demonstração, só neste aparelho.' : 'Publicado. Já está na sua página.');
  } catch (e) { diz(explica(e), true); if (e.st === 401) { acesso = null; guarda.poe(sessionStorage, SESSAO, null); tela('entrar'); eaviso.textContent = explica(e); } }
  mesa.inert = false; ocupado = false; publicar.textContent = 'Publicar'; estado();
};
addEventListener('beforeunload', e => { if (ocupado) e.preventDefault(); });

/* ---------- começo ---------- */
const h = new URLSearchParams(location.hash.slice(1));
if (h.get('access_token') && /recovery|invite/.test(h.get('type') || '')) { recebe({ access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), expires_in: +h.get('expires_in') }); history.replaceState(null, '', location.pathname); tela('nova'); }
else if (acesso && B.url) abre().catch(e => { tela('entrar'); if (e.st !== 401) eaviso.textContent = explica(e); });
else tela('entrar');
})();
