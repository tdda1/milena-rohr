(() => {
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const raiz = document.documentElement, T = $('#tela'), topo = $('#topo'), folhaG = $('#folhaG');
const parado = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- a porta da abertura, medida pelo texto ---------- */
let m = {};
function mede() {
  const W = T.clientWidth, A = T.clientHeight, lado = W >= 900 || W >= 600 && W > A * .82, s = T.style, px = v => v + 'px'; T.classList.toggle('lado', lado);
  // a porta nunca fica mais larga do que alta, e ela sempre cabe inteira do ombro ao topo da cabeca
  const y = lado ? A * (A < 520 ? .2 : .15) : A < 600 ? 66 : 82, tt = $('.txt').offsetTop, alto = lado ? A * (A < 520 ? .74 : .76) : Math.max(tt - 14 - y, A * .44);
  const pw = lado ? Math.min(alto * .6, W * .4, 460) : Math.min(Math.max(alto * .62, W * .5), alto * .7, W * .68), x = (lado ? W * (W < 900 ? .765 : .735) : W * .52) - pw / 2;
  s.setProperty('--ew', px(Math.min(pw * 1.31, alto * .83)));
  s.setProperty('--px', px(x)); s.setProperty('--py', px(y)); s.setProperty('--pw', px(pw)); s.setProperty('--ph', px(alto)); s.setProperty('--fim', lado ? '-101deg' : '-112deg'); m = { W, A, pw, alto, lado };
}
mede(); document.fonts && document.fonts.ready.then(mede);

/* ---------- luz acesa ou apagada ---------- */
const lamp = $('#lamp');
const diz = () => { const a = raiz.dataset.luz === 'acesa'; lamp.setAttribute('aria-label', a ? 'Apagar a luz: tema escuro' : 'Acender a luz: tema claro'); $('meta[name=theme-color]').content = a ? '#f7efe2' : '#0a0604'; };
lamp.addEventListener('click', () => { raiz.dataset.luz = raiz.dataset.luz === 'acesa' ? 'apagada' : 'acesa'; diz(); try { localStorage.setItem('luz', raiz.dataset.luz); } catch (e) {} });
diz();

/* ---------- menu ---------- */
const sala = $('#sala'), abre = $('#abre'), fecha = $('#fecha'); let lenis = null;
function porta(v) {
  sala.classList.toggle('aberta', v); abre.setAttribute('aria-expanded', v); $('main').inert = v; topo.inert = v;
  if (lenis) v ? lenis.stop() : lenis.start(); raiz.style.overflow = v && !lenis ? 'hidden' : '';
  (v ? fecha : abre).focus({ preventScroll: true });
}
abre.addEventListener('click', () => porta(true)); fecha.addEventListener('click', () => porta(false));
$$('a[href^="#"]', sala).forEach(a => a.addEventListener('click', () => porta(false), true));
addEventListener('keydown', e => { if (e.key === 'Escape' && sala.classList.contains('aberta')) porta(false); });

/* ---------- o teste dos 7 dias ----------
   ZAP: com o numero dela (55 + DDD + numero), o resultado ja abre escrito no WhatsApp.
   Vazio: copia o texto e abre o direct do Instagram. */
const ZAP = '', DIRECT = 'https://ig.me/m/milenarohrmentora';
const DIAS = [
  ['Segunda', 'na segunda', 'Um cliente pede desconto. Quem decide o preço?', 'o preço'],
  ['Terça', 'na terça', 'Chega um pedido novo. Quem fecha a venda?', 'a venda'],
  ['Quarta', 'na quarta', 'Um cliente quer cancelar. Quem resolve?', 'o cliente insatisfeito'],
  ['Quinta', 'na quinta', 'Vence um pagamento importante. Quem aprova?', 'os pagamentos'],
  ['Sexta', 'na sexta', 'Alguém da equipe falta. Quem reorganiza o dia?', 'a equipe'],
  ['Sábado', 'no sábado', 'O WhatsApp da empresa não para. Quem responde?', 'o atendimento'],
  ['Domingo', 'no domingo', 'A semana acabou. Quem fecha os números?', 'os números']];
const teste = $('#teste'), portas7 = $$('.p7'), trilho = $('#trilho'), perg = $('#perg'), expl = $('#expl'), opc = $('#opc'), volta = $('#volta');
let resp = [], dia = -1, ocupado = false, final = null;
const junta = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
function centra() {
  const st = getComputedStyle(teste), n = parseFloat, W = teste.clientWidth, fase = teste.dataset.fase, d = document.createElement('i');
  d.style.cssText = 'position:absolute;visibility:hidden;width:var(--dw);height:var(--dg)'; const p = portas7[0].cloneNode(false); p.removeAttribute('data-r'); p.className = 'p7'; p.style.cssText = 'position:absolute;visibility:hidden;transition:none;width:auto'; p.append(d); trilho.parentNode.append(p);
  const dw = d.offsetWidth; p.remove(); const g = document.createElement('i'); g.style.cssText = 'position:absolute;visibility:hidden;width:var(--dg)'; trilho.append(g); const dg = g.offsetWidth; g.remove();
  const x = fase === 'dia' ? W / 2 - dia * (dw + dg) - dw / 2 : (W - (7 * dw + 6 * dg)) / 2; trilho.style.setProperty('--tx', x + 'px');
}
const troca = f => { if (parado || !window.gsap) return f(); ocupado = true; gsap.to('.cx > *', { autoAlpha: 0, y: -10, duration: .22, ease: 'power2.in', onComplete() { f(); gsap.fromTo('.cx > *:not([hidden])', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .55, stagger: .06, ease: 'power3.out', clearProps: 'transform,opacity,visibility', onComplete() { ocupado = false; } }); setTimeout(() => ocupado = false, 420); } }); };
const botao = (v, t, s = '') => `<button type="button" class="op" data-v="${v}"><span>${t}${s && `<small>${s}</small>`}</span></button>`;
function vai(n) {
  dia = n; teste.dataset.fase = 'dia'; portas7.forEach((p, i) => { p.classList.toggle('vez', i === n); if (resp[i]) p.dataset.r = resp[i]; else p.removeAttribute('data-r'); }); if (n >= 0) portas7[n].removeAttribute('data-r'); centra();
  perg.innerHTML = `${DIAS[n][0]}. ${DIAS[n][2]}`; expl.hidden = true; volta.hidden = n === 0; volta.textContent = 'Voltar um dia';
  opc.innerHTML = botao('a', 'Minha equipe, sem me ligar') + botao('b', 'A equipe, depois de me ligar') + botao('c', 'Só eu');
}
function acaba() {
  const cs = resp.map((r, i) => r === 'c' ? i : -1).filter(i => i >= 0), bs = resp.map((r, i) => r === 'b' ? i : -1).filter(i => i >= 0), t = l => junta(l.map(i => DIAS[i][3]));
  const nv = bs.length === 1 ? 'uma vez' : ['', '', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete'][bs.length] + ' vezes';
  const tit = cs.length ? `Sua empresa para ${DIAS[cs[0]][1]}.` : bs.length ? `Sua empresa anda, mas te liga ${nv}.` : 'Sua empresa anda sem você.';
  const txt = [cs.length && `Só você resolve ${t(cs)}.`, bs.length && `Antes de resolver ${t(bs)}, a equipe te liga.`, !cs.length && !bs.length && 'Sete dias, sete portas abertas. O próximo passo é crescer sem voltar ao centro de tudo.'].filter(Boolean).join(' ');
  final = { tit, txt, msg: `Oi, Milena! Fiz o teste dos 7 dias no seu site. Resultado: ${tit.replace('Sua', 'minha').replace('sem você', 'sem mim').replace('te liga', 'me liga').replace('.', '')}. ${cs.length ? `Só eu resolvo ${t(cs)}. ` : ''}${bs.length ? `Para resolver ${t(bs)}, a equipe me liga antes. ` : ''}Quero entender por onde começar.` };
  dia = -1; teste.dataset.fase = 'fim'; portas7.forEach((p, i) => { p.classList.remove('vez'); p.dataset.r = resp[i]; }); centra();
  perg.textContent = tit; expl.hidden = false; expl.innerHTML = `${txt}<br><br>“Ela cresce quando a empresa deixa de depender dele.”`;
  opc.innerHTML = botao('manda', 'Levar meu resultado para a Milena', ZAP ? 'abre no WhatsApp, já escrito' : 'copia o texto e abre o direct: é só colar') + botao('posta', 'Postar nos stories', 'e marcar outro dono de empresa');
  volta.hidden = false; volta.textContent = 'Refazer o teste';
}
function responde(v) {
  if (ocupado) return; ocupado = true; resp[dia] = v; const p = portas7[dia]; p.classList.remove('vez'); p.dataset.r = v; navigator.vibrate && v === 'c' && navigator.vibrate(30);
  const segue = () => troca(() => dia < 6 ? vai(dia + 1) : acaba());
  if (parado) { segue(); setTimeout(() => ocupado = false, 350); } else setTimeout(() => { ocupado = false; segue(); }, 780);
}
async function imagem() {
  await Promise.all([document.fonts.load('600 100px Bod'), document.fonts.load('400 40px Han')]);
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const g = c.getContext('2d'); const f = g.createRadialGradient(540, 300, 60, 540, 500, 1300); f.addColorStop(0, '#3a1f0e'); f.addColorStop(1, '#0a0604'); g.fillStyle = f; g.fillRect(0, 0, 1080, 1920);
  const arco = (x, y, w, h) => { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); };
  resp.forEach((r, i) => { const w = 104, x = 90 + i * 132, y = 380, h = 210; const l = r === 'a' ? 1 : r === 'b' ? .5 : 0; arco(x, y, w, h); g.fillStyle = '#170b05'; g.fill(); if (l) { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#9a5a22'); q.addColorStop(.6, '#f0b365'); q.addColorStop(1, '#fff0cf'); g.save(); arco(x, y, w, h); g.clip(); g.fillStyle = q; g.fillRect(x + w * (1 - l), y, w * l, h); g.restore(); } arco(x, y, w, h); g.strokeStyle = l ? '#dfae6c' : 'rgba(223,174,108,.4)'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#d9c6aa'; g.font = '400 34px Han'; g.textAlign = 'center'; g.fillText(['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'][i], x + w / 2, y + h + 52); });
  const eu = new Image(); eu.src = $('#ela').currentSrc || $('#ela').src; try { await eu.decode(); const q = g.createRadialGradient(760, 1500, 40, 760, 1500, 520); q.addColorStop(0, 'rgba(236,158,84,.75)'); q.addColorStop(1, 'rgba(120,60,20,0)'); g.fillStyle = q; g.fillRect(200, 980, 880, 940); g.drawImage(eu, 400, 1150, 770, 771); const s = g.createLinearGradient(0, 1560, 0, 1920); s.addColorStop(0, 'rgba(10,6,4,0)'); s.addColorStop(1, 'rgba(10,6,4,.95)'); g.fillStyle = s; g.fillRect(0, 1560, 1080, 360); } catch (x) {}
  g.textAlign = 'left'; const quebra = (t, x, y, w, l) => { let a = ''; for (const p of t.split(' ')) { if (g.measureText(a + p).width > w) { g.fillText(a.trim(), x, y); y += l; a = ''; } a += p + ' '; } g.fillText(a.trim(), x, y); return y + l; };
  g.fillStyle = '#d9c6aa'; g.font = '400 44px Han'; g.fillText('Sete dias sem mim', 90, 300); g.fillStyle = '#fff6e6'; const longo = final.tit.length > 32; g.font = `600 ${longo ? 108 : 132}px Bod`; let y = quebra(final.tit.replace('Sua', 'Minha').replace('sem você', 'sem mim').replace('te liga', 'me liga'), 90, longo ? 880 : 900, 900, longo ? 114 : 138);
  g.fillStyle = '#d9c6aa'; g.font = '400 46px Han'; y = quebra('E a sua, anda sem você? Faça o teste.', 90, y + 20, 470, 60); g.fillStyle = '#dfae6c'; g.font = '600 50px Bod'; g.fillText('Milena Rohr', 90, 1584); g.fillStyle = '#d9c6aa'; g.font = '400 40px Han'; g.fillText('@milenarohrmentora', 90, 1640);
  return c;
}
window.__imagem = imagem;
opc.addEventListener('click', async e => {
  const b = e.target.closest('.op'); if (!b) return; const v = b.dataset.v;
  if (v === 'ir') return ocupado || troca(() => vai(0)); if ('abc'.includes(v) && dia >= 0) return responde(v);
  if (v === 'manda') {
    if (ZAP) return open(`https://wa.me/${ZAP}?text=${encodeURIComponent(final.msg)}`, '_blank', 'noopener');
    // copia e abre dentro do mesmo toque: o iPhone barra janela aberta depois de espera
    const s = $('small', b), a = document.createElement('textarea'); let ok = false; a.value = final.msg; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;font-size:16px;opacity:0'; document.body.append(a); a.select(); a.setSelectionRange(0, a.value.length); try { ok = document.execCommand('copy'); } catch (x) {} a.remove(); b.focus({ preventScroll: true });
    const diz = () => s.textContent = ok ? 'Texto copiado. Cole na conversa que abriu.' : final.msg, ct = !ok && navigator.clipboard ? navigator.clipboard.writeText(final.msg) : null;
    open(DIRECT, '_blank', 'noopener'); if (ct) try { await ct; ok = true; } catch (x) {} diz(); return;
  }
  if (v === 'posta') {
    const s = $('small', b); s.textContent = 'preparando a imagem'; const c = await imagem(), bl = await new Promise(r => c.toBlob(r, 'image/png')), arq = new File([bl], 'meu-teste-dos-7-dias.png', { type: 'image/png' });
    try { if (navigator.canShare && navigator.canShare({ files: [arq] })) { await navigator.share({ files: [arq] }); s.textContent = 'e marcar outro dono de empresa'; return; } } catch (x) { s.textContent = 'e marcar outro dono de empresa'; if (x.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = arq.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); s.textContent = 'Imagem salva. Agora é só postar.';
  }
});
volta.addEventListener('click', () => { if (ocupado) return; if (teste.dataset.fase === 'fim') { resp = []; troca(() => vai(0)); } else if (dia > 0) { resp.length = dia - 1; troca(() => vai(dia - 1)); } });
centra(); let lg = innerWidth; addEventListener('resize', () => { mede(); if (innerWidth !== lg) { lg = innerWidth; centra(); } });

/* ---------- movimento ---------- */
const cor = () => { const v = $('.vence').getBoundingClientRect(), t = teste.getBoundingClientRect(); topo.classList.toggle('claro', t.bottom < 60); topo.classList.toggle('passa', t.top < 40 && t.bottom >= 60); topo.classList.toggle('dia', !parado && v.top < -(v.height - innerHeight) * .3 && t.top > 40); };
addEventListener('scroll', cor, { passive: true }); cor();
gsap.registerPlugin(ScrollTrigger);
if (parado) return;
lenis = new Lenis({ lerp: .11, anchors: true });
lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);

// 1. uma fresta de luz, a porta se abre e ela esta la
const direto = scrollY > 40 || /parado/.test(location.hash), tl = gsap.timeline({ delay: .25, paused: direto });
if (!direto) {
  gsap.set('.a1,.a2,.sub,.vai', { autoAlpha: 0 }); gsap.set(topo, { autoAlpha: 0 });
  tl.fromTo('#portal', { autoAlpha: 0 }, { autoAlpha: 1, duration: .5 }, 0)
    .fromTo(folhaG, { '--gira': '0deg' }, { '--gira': '-7deg', duration: .7, ease: 'power2.out' }, .15)
    .to(folhaG, { '--gira': () => m.lado ? '-101deg' : '-112deg', duration: 1.75, ease: 'power3.inOut' }, .75)
    .fromTo('#reflexo', { opacity: 0, scaleX: .08 }, { opacity: 1, scaleX: 1, duration: 1.6, ease: 'power3.inOut' }, .8)
    .fromTo('.luzG', { filter: 'brightness(1.7)' }, { filter: 'brightness(1)', duration: 1.6 }, 1)
    .fromTo('#ela', { filter: 'brightness(.12)', yPercent: 3, scale: .97 }, { filter: 'brightness(1)', yPercent: 0, scale: 1, duration: 1.5, ease: 'power2.out' }, 1.15)
    .to(topo, { autoAlpha: 1, duration: .7 }, 1.2)
    .fromTo('.a1', { autoAlpha: 0, filter: 'blur(18px)' }, { autoAlpha: .78, filter: 'blur(2.3px)', duration: 1, ease: 'power2.out' }, .9)
    .fromTo('.a2', { autoAlpha: 0, filter: 'blur(16px)' }, { autoAlpha: 1, filter: 'blur(0px)', duration: 1.1, ease: 'power3.out' }, 1.25)
    .fromTo('.sub,.vai', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .8, stagger: .12, ease: 'power3.out' }, 1.7);
}
// 2. a rolagem atravessa a porta, ate a luz tomar a tela
gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.vence', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => { if (s.progress > .004 && tl.progress() < 1) tl.progress(1); }, onLeave: () => gsap.set('#portal', { visibility: 'hidden' }), onEnterBack: () => gsap.set('#portal', { visibility: 'visible' }) } })
  .to('.txt', { y: () => -m.A * .1, autoAlpha: 0, duration: .2 }, .02).to('#reflexo', { opacity: 0, duration: .2 }, .1)
  .to('#portal', { scale: () => Math.max(m.W / m.pw * 1.9, 3.4), x: () => m.lado ? -(m.W * .235) : -(m.W * .02), duration: .54, ease: 'power2.in' }, .06)
  .to('#ela', { opacity: 0, duration: .13 }, .2).to('#clarao', { opacity: 1, duration: .17 }, .2).to('#frasel .p', { opacity: 1, duration: .07, stagger: .036 }, .3).to({}, { duration: .06 }, .94);
T.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || scrollY > 20 || tl.progress() < 1 && !direto) return; gsap.to(folhaG, { '--gira': (m.lado ? -101 : -112) + (e.clientX / m.W - .5) * 14 + 'deg', duration: 1.2, overwrite: true }); gsap.to('#ela', { x: (e.clientX / m.W - .5) * -9, duration: 1.2, overwrite: 'auto' }); });

// 3. cada link e uma porta que se abre conforme sobe na tela
$$('.porta').forEach((p, i) => gsap.fromTo(p, { '--luz': 0 }, { '--luz': 1, ease: 'power1.inOut', scrollTrigger: { trigger: p, start: () => innerWidth < 900 ? 'top 78%' : `top+=${i * 60} 82%`, end: '+=' + Math.round(innerHeight * .42), scrub: .4 } }));
$$('.voz p').forEach(v => gsap.to($$('.p', v), { opacity: 1, ease: 'none', stagger: .5, duration: 1, scrollTrigger: { trigger: v, start: 'top 84%', end: 'bottom 52%', scrub: true } }));
$$('.quadro').forEach(f => gsap.fromTo(f, { '--py': '-3.4%' }, { '--py': '3.4%', ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } }));
$$('.trilha li').forEach(l => ScrollTrigger.create({ trigger: l, start: 'top 78%', onEnter: () => l.classList.add('on'), onLeaveBack: () => l.classList.remove('on') }));
gsap.fromTo('.data b', { '--v': 0 }, { '--v': 1, ease: 'none', scrollTrigger: { trigger: '.data', start: 'top 82%', end: 'top 14%', scrub: true } });
gsap.fromTo('.livro img', { yPercent: 9 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.livro', start: 'top bottom', end: 'top 25%', scrub: true } });
$$('h2:not(#perg)').forEach(h => gsap.from(h, { opacity: 0, filter: 'blur(10px)', y: 18, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 86%' } }));
addEventListener('load', () => { mede(); centra(); ScrollTrigger.refresh(); });
})();
