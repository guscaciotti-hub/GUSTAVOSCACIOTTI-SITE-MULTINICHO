/* ===================================================================
   GOOGLE ADS: COLE AQUI o ID/rótulo da conversão, no formato
   'AW-0000000000/AbCdEfGhIjKl'. É o único lugar a mexer.
   Vazio = nenhuma tag do Google carrega.
   =================================================================== */
var GADS_CONVERSAO = '';

var ZAP = '5513982287720';
var PAINEL_LEADS_URL = 'https://gmycqvvvglexbtbqkjzi.supabase.co/functions/v1/leads-intake'; // mesmo painel do site odonto

/* MODO PRÉVIA: fora do domínio final nada é rastreado e nenhum lead vai para o painel. */
var PREVIA = !/(^|\.)gustavoscaciotti\.com\.br$/.test(location.hostname);

/* ---------- Google tag ---------- */
window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function(){ dataLayer.push(arguments); };
(function(){
  if(PREVIA || !GADS_CONVERSAO) return;
  var id = GADS_CONVERSAO.split('/')[0], s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.appendChild(s);
  gtag('js', new Date()); gtag('config', id);
})();

/* ÚNICA conversão do site. Chamada só no lead QUALIFICADO, uma vez por envio. */
function dispararConversaoQualificado(idLead){
  if(PREVIA || !GADS_CONVERSAO){ console.log('[gads] conversão suprimida (prévia ou rótulo vazio)', idLead); return; }
  gtag('event', 'conversion', { send_to: GADS_CONVERSAO, transaction_id: idLead });
}

/* ---------- Origem do clique: UTMs + gclid (vale o último clique com parâmetro) ---------- */
var CAMPOS_ORIGEM = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','gbraid','wbraid','fbclid'];
var ORIGEM = (function(){
  var novo = {}, q = new URLSearchParams(location.search);
  CAMPOS_ORIGEM.forEach(function(k){ var v = (q.get(k) || '').trim().slice(0,250); if(v) novo[k] = v; });
  try{
    if(Object.keys(novo).length){ localStorage.setItem('gs_origem', JSON.stringify(novo)); return novo; }
    return JSON.parse(localStorage.getItem('gs_origem') || '{}') || {};
  }catch(e){ return novo; }
})();
function canal(){
  if(ORIGEM.gclid || ORIGEM.gbraid || ORIGEM.wbraid) return 'google-ads';
  if(ORIGEM.utm_source) return ORIGEM.utm_source + (ORIGEM.utm_medium ? '-' + ORIGEM.utm_medium : '');
  if(ORIGEM.fbclid) return 'meta';
  try{ var h = new URL(document.referrer).hostname; if(h && h !== location.hostname) return h.replace(/^www\./,''); }catch(e){}
  return 'direto';
}

/* ---------- Efeitos ---------- */
(function(){
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.trilho').forEach(function(t){
    var c = t.cloneNode(true); c.classList.add('copia'); c.setAttribute('aria-hidden','true');
    c.querySelectorAll('img').forEach(function(i){ i.alt=''; });
    t.parentNode.appendChild(c);
  });
  function conta(el){
    var fim = +el.dataset.n, t0 = null;
    function f(t){
      if(t0 === null) t0 = t;
      var p = Math.min((t - t0) / 1400, 1);
      el.textContent = Math.round(fim * (1 - Math.pow(1 - p, 4)));
      if(p < 1) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }
  var alvos = document.querySelectorAll('.rv'), nums = document.querySelectorAll('[data-n]');
  if(!('IntersectionObserver' in window) || parado){ alvos.forEach(function(e){ e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting) return;
      io.unobserve(e.target);
      if(e.target.dataset.n) return conta(e.target);
      e.target.classList.add('in');
      setTimeout(function(){ e.target.classList.add('pronto'); }, 1300);
    });
  }, { threshold: .1, rootMargin: '0px 0px -5% 0px' });
  alvos.forEach(function(el){
    var i = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.setProperty('--d', Math.min(i, 4) * .08 + 's'); io.observe(el);
  });
  nums.forEach(function(el){ io.observe(el); });
})();

/* vídeo: só baixa quando a pessoa aperta o play */
(function(){
  var b = document.getElementById('play'), v = document.getElementById('video');
  if(!b) return;
  b.addEventListener('click', function(){ b.remove(); v.controls = true; v.play(); v.focus(); });
})();

/* ---------- Formulário de qualificação ---------- */
(function(){
  var form = document.getElementById('form');
  if(!form) return;
  var resp = {}, enviado = false;

  /* no celular, os botões param direto no formulário, sem passar pelo texto da seção */
  function noForm(){ if(innerWidth <= 820) form.scrollIntoView({ block: 'start' }); }
  document.querySelectorAll('a[href="#diagnostico"], a[href="/#diagnostico"]').forEach(function(l){
    l.addEventListener('click', function(e){ if(innerWidth <= 820){ e.preventDefault(); noForm(); } });
  });
  if(location.hash === '#diagnostico') setTimeout(noForm, 80);

  /* botão fixo do celular: aparece depois do hero e some no formulário */
  var fixo = document.querySelector('.fixo'), vis = {};
  if(fixo && 'IntersectionObserver' in window){
    var o = new IntersectionObserver(function(es){
      es.forEach(function(e){ vis[e.target.id] = e.isIntersecting; });
      fixo.classList.toggle('on', !vis.topo && !vis.diagnostico);
    });
    o.observe(document.getElementById('topo')); o.observe(document.getElementById('diagnostico'));
  }

  function mostra(id, foco){
    form.querySelectorAll('.etapa').forEach(function(e){ e.hidden = e.id !== id; });
    var n = +(document.getElementById(id).dataset.passo || 4);
    form.querySelectorAll('.prog i').forEach(function(b, i){ b.classList.toggle('on', i < n); });
    if(foco !== false) document.querySelector('#' + id + ' h3').focus({ preventScroll: true });
    var topo = form.getBoundingClientRect().top;
    if(topo < 0) form.scrollIntoView({ block: 'start' });
  }
  form.addEventListener('click', function(e){
    var op = e.target.closest('.op'), v = e.target.closest('[data-volta]');
    if(op){
      resp[op.parentNode.dataset.campo] = { valor: op.dataset.v, texto: op.textContent.trim() };
      op.parentNode.querySelectorAll('.op').forEach(function(b){ b.setAttribute('aria-pressed', b === op); });
      mostra(op.parentNode.dataset.prox);
    }
    if(v) mostra(v.dataset.volta);
  });

  var DDDS = '11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'.split(' ');
  function digitos(r){ var d = String(r).replace(/\D/g,''); if(d.length > 11 && d.slice(0,2) === '55') d = d.slice(2); return d.slice(0,11); }
  function valido(d){ return /^\d{2}9\d{8}$/.test(d) && DDDS.indexOf(d.slice(0,2)) > -1 && !/^(\d)\1{7}$/.test(d.slice(3)) && d.slice(3) !== '12345678'; }
  var zap = document.getElementById('zap'), nome = document.getElementById('nome'), erro = document.getElementById('erro');
  zap.addEventListener('input', function(){
    var d = digitos(zap.value);
    zap.value = !d ? '' : d.length <= 2 ? '(' + d : '(' + d.slice(0,2) + ') ' + d.slice(2,7) + (d.length > 7 ? '-' + d.slice(7) : '');
  });

  /* QUALIFICADO = investe R$ 3 mil+ OU fatura R$ 100 mil+ */
  function qualificado(){
    return ['3k_10k','acima_10k'].indexOf(resp.investimento.valor) > -1 || ['100k_300k','acima_300k'].indexOf(resp.faturamento.valor) > -1;
  }

  document.getElementById('dados').addEventListener('submit', function(e){
    e.preventDefault();
    if(enviado) return;
    var n = nome.value.trim(), d = digitos(zap.value);
    if(n.length < 2){ erro.textContent = 'Digite o seu nome.'; nome.focus(); return; }
    if(!valido(d)){ erro.textContent = 'Confira o WhatsApp: DDD + celular com 9 dígitos.'; zap.focus(); return; }
    if(!resp.segmento || !resp.faturamento || !resp.investimento){ mostra('e1'); return; }
    erro.textContent = ''; enviado = true;

    var ok = qualificado();
    var idLead = window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'gs-' + Date.now() + '-' + Math.random().toString(36).slice(2);
    enviarPainel(n, d, ok, idLead);

    if(!ok){ mostra('fora'); return; }

    var linhas = [
      'Olá, Gustavo! Preenchi o formulário do site e quero agendar o diagnóstico de 30 min.', '',
      'Nome: ' + n,
      'Segmento: ' + resp.segmento.texto,
      'Faturamento mensal: ' + resp.faturamento.texto,
      'Investimento em anúncios: ' + resp.investimento.texto
    ];
    var ref = CAMPOS_ORIGEM.filter(function(k){ return ORIGEM[k]; }).map(function(k){ return k + '=' + ORIGEM[k]; });
    if(ref.length) linhas.push('', 'Origem: ' + ref.join(' | '));
    document.getElementById('agendar').href = 'https://wa.me/' + ZAP + '?text=' + encodeURIComponent(linhas.join('\n'));
    mostra('recebido');
    dispararConversaoQualificado(idLead);
  });

  /* Grava o lead no painel e avisa no WhatsApp do Gustavo, mesmo que a pessoa não clique no botão. */
  function enviarPainel(n, d, ok, idLead){
    var corpo = {
      origem: 'site-gustavo-multinicho', nome: n, whatsapp: '55' + d,
      papel: 'Site pessoal multinicho, ' + resp.segmento.texto,  // campos que o aviso de WhatsApp já lê
      tamanho: 'fatura ' + resp.faturamento.texto,
      verba: resp.investimento.texto,
      classificacao: ok ? 'qualificado' : 'nao_qualificado',
      segmento: resp.segmento.texto, faturamento: resp.faturamento.valor, investimento: resp.investimento.valor,
      lead_id: idLead, canal: canal(), referrer: document.referrer || '', pagina: location.origin + location.pathname
    };
    CAMPOS_ORIGEM.forEach(function(k){ if(ORIGEM[k]) corpo[k] = ORIGEM[k]; });
    if(PREVIA){ console.log('[painel] envio suprimido (prévia)', corpo); return; }
    fetch(PAINEL_LEADS_URL, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }).catch(function(){});
  }
})();
