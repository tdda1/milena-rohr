/* O que a Milena pode trocar. Cada campo aponta para o lugar dele na página. */
window.LINKS_CAMPOS = [
  { grupo: 'Abertura', vai: '#inicio', campos: [
    { id: 'ab-frase1', nome: 'Primeira frase', sel: '.a1' },
    { id: 'ab-frase2', nome: 'Segunda frase', sel: '.a2' },
    { id: 'ab-texto', nome: 'Apresentação', sel: '.sub', parte: 'ultimo', linhas: 3 },
    { id: 'ab-botao', nome: 'Botão do teste', sel: '.txt .entra > span', parte: 'primeiro' },
    { id: 'ab-botao2', nome: 'Texto menor do botão', sel: '.txt .entra small' },
    { id: 'ab-luz', nome: 'Frase dentro da luz', tipo: 'frase', sel: '#frasel', linhas: 2 }] },
  { grupo: 'Teste dos 7 dias', vai: '#teste', campos: [
    { id: 'te-pergunta', nome: 'Pergunta', sel: '#perg', linhas: 3 },
    { id: 'te-texto', nome: 'Explicação', sel: '#expl', linhas: 3 }] },
  { grupo: 'Portas', vai: '#portas', campos: [
    { id: 'po-titulo', nome: 'Título', sel: '#portas h2' },
    { id: 'po-ordem', nome: 'Ordem das portas', tipo: 'ordem', pai: '.corredor', itens: [
      { id: 'alinha', sel: '.porta:nth-child(1)' },
      { id: 'mentoria', sel: '.porta:nth-child(2)', junto: '.sala a[href$="ref=mentoria"]' },
      { id: 'palestras', sel: '.porta:nth-child(3)', junto: '.sala a[href$="ref=palestra"]' },
      { id: 'livros', sel: '.porta:nth-child(4)' }] },
    ...[['alinha', 1, 'a[href*="chat.whatsapp.com"]', 'Link do grupo no WhatsApp', 'quente'], ['mentoria', 2, 'a[href$="ref=mentoria"]', 'Link', 'quente'], ['palestras', 3, 'a[href$="ref=palestra"]', 'Link', 'quente'], ['livros', 4, 'a[href*="hotmart.com"]', 'Link dos livros', '']]
      .flatMap(([k, n, link, nl, tom]) => { const p = `.porta:nth-child(${n})`; return [
        { id: `po-${k}-nome`, sub: { alinha: 'ALINHA', mentoria: 'Mentoria', palestras: 'Palestras', livros: 'Livros' }[k], porta: k, nome: 'Nome', sel: `${p} .rot b` },
        { id: `po-${k}-texto`, porta: k, nome: 'Texto', sel: `${p} .rot span` },
        { id: `po-${k}-chamada`, porta: k, nome: 'Chamada', sel: `${p} .rot i` },
        { id: `po-${k}-link`, porta: k, nome: nl, tipo: 'link', sel: link },
        { id: `po-${k}-foto`, porta: k, nome: 'Foto', tipo: 'foto', sel: `${p} img`, tom, alt: k === 'livros' ? 'Capa do livro' : 'Milena Rohr' }]; })] },
  { grupo: 'Primeiro vídeo', vai: '#pergunta', campos: [
    { id: 'v1-ver', nome: 'Mostrar na página', tipo: 'mostra', sel: '#pergunta' },
    { id: 'v1-link', nome: 'Link do vídeo', tipo: 'link', sel: '#pergunta .quadro' },
    { id: 'v1-foto', nome: 'Foto', tipo: 'foto', sel: '#pergunta .quadro img', tom: 'quente', alt: 'Milena Rohr no vídeo' },
    { id: 'v1-rotulo', nome: 'Texto do botão', sel: '#pergunta .toca', parte: 'ultimo' },
    { id: 'v1-frase', nome: 'Frase', tipo: 'frase', sel: '#pergunta .voz p', linhas: 3 },
    { id: 'v1-fonte', nome: 'De onde é a frase', sel: '#pergunta .voz small' }] },
  { grupo: 'Quem é', vai: '#quem', campos: [
    { id: 'qu-titulo', nome: 'Título', sel: '#quem h2' },
    { id: 'qu-texto', nome: 'Apresentação', sel: '#quem .intro', linhas: 6 },
    { id: 'qu-foto', nome: 'Foto', tipo: 'foto', sel: '#quem .arcofoto img', tom: 'quente', alt: 'Milena Rohr' },
    ...[1, 2, 3, 4, 5].flatMap(n => [
      { id: `qu-${n}-nome`, sub: `Linha ${n}`, nome: 'Nome', sel: `.trilha li:nth-child(${n}) b` },
      { id: `qu-${n}-texto`, nome: 'Texto', sel: `.trilha li:nth-child(${n}) > span`, linhas: 2 }])] },
  { grupo: 'Segundo vídeo', vai: '#aula', campos: [
    { id: 'v2-ver', nome: 'Mostrar na página', tipo: 'mostra', sel: '#aula' },
    { id: 'v2-link', nome: 'Link do vídeo', tipo: 'link', sel: '#aula .quadro' },
    { id: 'v2-foto', nome: 'Foto', tipo: 'foto', sel: '#aula .quadro img', tom: 'pb', alt: 'Milena Rohr' },
    { id: 'v2-rotulo', nome: 'Texto do botão', sel: '#aula .toca', parte: 'ultimo' },
    { id: 'v2-frase', nome: 'Frase', tipo: 'frase', sel: '#aula .voz p', linhas: 3 },
    { id: 'v2-fonte', nome: 'De onde é a frase', sel: '#aula .voz small' }] },
  { grupo: 'Encontro da ALINHA', vai: '#alinha', campos: [
    { id: 'al-ver', nome: 'Mostrar na página', tipo: 'mostra', sel: '#alinha', junto: '.links a[href="#alinha"]' },
    { id: 'al-rotulo', nome: 'Chamada', sel: '#alinha .data > div:first-child .intro' },
    { id: 'al-dia', nome: 'Dia', sel: '#alinha .n b', max: 2 },
    { id: 'al-mes', nome: 'Mês', sel: '#alinha .n span', parte: 'primeiro', max: 16 },
    { id: 'al-semana', nome: 'Dia da semana', sel: '#alinha .n span', parte: 'ultimo', max: 16 },
    { id: 'al-titulo', nome: 'Título', sel: '#alinha h2' },
    { id: 'al-texto', nome: 'Texto', sel: '#alinha .data > div:last-child .intro', linhas: 5 },
    { id: 'al-botao', nome: 'Texto do botão', sel: '#alinha .acao' }] },
  { grupo: 'Livro', vai: '#livros', campos: [
    { id: 'li-ver', nome: 'Mostrar na página', tipo: 'mostra', sel: '#livros', junto: '.links a[href="#livros"]' },
    { id: 'li-foto', nome: 'Capa', tipo: 'foto', sel: '#livros .livro img', alt: 'Capa do livro' },
    { id: 'li-titulo', nome: 'Título', sel: '#livros h2' },
    { id: 'li-texto', nome: 'Texto', sel: '#livros .intro', linhas: 5 },
    { id: 'li-botao', nome: 'Texto do botão', sel: '#livros .acao' }] },
  { grupo: 'Depoimento', vai: '#quemvive', campos: [
    { id: 'de-ver', nome: 'Mostrar na página', tipo: 'mostra', sel: '#quemvive' },
    { id: 'de-frase', nome: 'Frase', tipo: 'frase', sel: '#quemvive .voz p', linhas: 3 },
    { id: 'de-autor', nome: 'Quem disse', sel: '#quemvive .voz small' }] },
  { grupo: 'Final e outros links', vai: '#fim', campos: [
    { id: 'fi-titulo', nome: 'Título', sel: '#fim h2' },
    { id: 'fi-texto', nome: 'Texto', sel: '#fim .intro' },
    { id: 'fi-botao', nome: 'Botão', sel: '#fim .entra > span', parte: 'primeiro' },
    { id: 'fi-botao2', nome: 'Texto menor do botão', sel: '#fim .entra small' },
    { id: 'fi-lista', nome: 'Outros links', tipo: 'lista', sel: '#fim .lista' },
    { id: 'fi-cidade', nome: 'Cidade', sel: '#fim .pe' }] }
];
