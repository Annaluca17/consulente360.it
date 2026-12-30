// Date ricavate con Consulente360 0.7.0 sugli stessi tre casi inventati. Se cambiano i fogli, vanno ricalcolate lì.
{
  const FISSI = { 18: 'F24', 31: 'LUL' };
  const CLIENTI = ['Alfa Meccanica', 'Beta Servizi', 'Epsilon Trasporti']; // il foglio n è del cliente n
  const FESTE = [1, 6];
  const CASI = [
    { titolo: 'Assunzione di Mario Rossi', segni: [[12, 'UniLav'], [12, 'Contratto'], [13, 'Formazione']],
      testo: 'Contratto e UniLav entro il 12, formazione dal 13, primo cedolino il 10 febbraio.' },
    { titolo: 'Dimissioni di Laura Bianchi', segni: [[20, 'UniLav']],
      testo: 'UniLav di cessazione entro il 20.' },
    { titolo: 'Proroga di Paolo Greco', segni: [[25, 'UniLav'], [25, 'Causale', true]],
      testo: 'UniLav entro il 25.', guaio: 'Superi i 12 mesi e manca la causale.' },
  ];
  let cliente = null, detto = [];
  const INIZIO = ['', '', 'Trascina un foglio sul calendario, o toccalo.'];
  const $ = id => document.getElementById(id);
  const griglia = $('griglia'), esito = $('esito'), azioni = $('azioni'), calendario = $('calendario');
  const fogli = [...document.querySelectorAll('.foglio')];
  const el = (tag, classe, testo) => { const e = document.createElement(tag); if (classe) e.className = classe; if (testo) e.textContent = testo; return e; };
  const caselle = {}, fascia = $('fascia');

  for (const g of ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom']) griglia.append(el('li', 'nome', g));
  for (let i = 0; i < 4; i++) griglia.append(el('li')); // il 1° gennaio 2027 è venerdì
  for (let g = 1; g <= 31; g++) {
    const c = caselle[g] = el('li', FESTE.includes(g) || (g + 3) % 7 === 6 ? 'festa' : '');
    c.append(el('span', 'num', String(g)));
    if (FISSI[g]) { const s = el('span', 'segno fisso'); s.dataset.nome = FISSI[g]; c.append(s); }
    griglia.append(c);
  }

  // Lo scadenzario di un cliente (null = tutti): il calendario mostra solo le sue scadenze, la fascia le elenca.
  function filtra(k) {
    cliente = k;
    [...$('clienti').children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === (k ?? -1) + 1)));
    griglia.querySelectorAll('.fisso').forEach(s => { s.textContent = s.dataset.nome + (k === null ? ' × ' + CLIENTI.length : ''); });
    griglia.querySelectorAll('[data-cliente]').forEach(s => { s.hidden = k !== null && +s.dataset.cliente !== k; });
    if (k === null) return mostra(...detto);
    const giorni = Object.entries(caselle).flatMap(([g, c]) => {
      const voci = [...c.querySelectorAll('.segno:not([hidden])')].map(s => s.dataset.nome);
      return voci.length ? [voci.join(' e ') + ' il ' + g] : [];
    });
    mostra('', CLIENTI[k], giorni.join(', ') + '.');
  }
  function scrivi(...m) { detto = m; filtra(null); }

  function mostra(stato, titolo, testo, guaio) {
    fascia.className = 'esito ' + stato;
    esito.replaceChildren(...[titolo && el('b', '', titolo), testo && document.createTextNode(testo + ' '), guaio && el('span', 'rosso', guaio)].filter(Boolean));
  }
  function bottone(testo, classe, fai) { const b = el('button', classe, testo); b.type = 'button'; b.onclick = fai; return b; }

  // Fogli da prendere: vibrano finché nessuno li tocca, la freccia sta sul primo disponibile.
  function invita() {
    const box = $('fogli');
    box.classList.remove('invito');
    void box.offsetWidth; // riavvia l'animazione
    box.classList.add('invito');
    const primo = fogli.find(f => !f.classList.contains('usato'));
    fogli.forEach(f => f.parentElement.classList.toggle('prossimo', f === primo));
  }
  function zitti() {
    $('fogli').classList.remove('invito');
    fogli.forEach(f => f.parentElement.classList.remove('prossimo'));
  }

  function posa(n) {
    zitti();
    const caso = CASI[n];
    fogli[n].classList.add('usato');
    fogli.forEach(f => { f.disabled = true; });
    caso.segni.forEach(([giorno, testo, guaio], i) => {
      const s = el('span', 'segno letto', testo);
      s.dataset.nome = testo;
      s.dataset.cliente = n;
      s.dataset.esito = guaio ? 'guaio' : 'fatto';
      s.style.animationDelay = i * 110 + 'ms';
      caselle[giorno].append(s);
    });
    scrivi('letto', caso.titolo, caso.testo, caso.guaio);
    const ok = bottone('Conferma', 'bottone', conferma);
    azioni.replaceChildren(ok);
    ok.focus({ preventScroll: true });
    if (calendario.getBoundingClientRect().bottom > innerHeight) calendario.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }

  function conferma() {
    griglia.querySelectorAll('.letto').forEach(s => { s.className = 'segno ' + s.dataset.esito; });
    const restano = fogli.filter(f => !f.classList.contains('usato'));
    restano.forEach(f => { f.disabled = false; });
    if (restano.length) {
      scrivi('fatto', 'Segnato.', restano.length === 2 ? 'Restano due fogli.' : 'Resta un foglio.');
      azioni.replaceChildren();
      invita();
      restano[0].focus({ preventScroll: true });
      if (restano[0].getBoundingClientRect().top < 0) $('fogli').scrollIntoView({ block: 'start', behavior: 'smooth' });
      return;
    }
    scrivi('fatto', 'Tre fogli, sei scadenze.', 'E una causale da recuperare.');
    const demo = el('a', 'bottone chiaro', 'Apri la demo');
    demo.href = '/demo/';
    azioni.replaceChildren(demo, bottone('Ricomincia', 'via', ricomincia));
    demo.focus({ preventScroll: true });
  }

  function ricomincia() {
    griglia.querySelectorAll('.fatto, .guaio').forEach(s => s.remove());
    fogli.forEach(f => { f.disabled = false; f.classList.remove('usato'); });
    scrivi(...INIZIO);
    azioni.replaceChildren();
    invita();
  }

  // Col mouse si trascina; col dito si tocca, così la pagina continua a scorrere.
  fogli.forEach((f, n) => {
    let da = null, mosso = false;
    const sopra = e => { const r = calendario.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; };
    const lascia = () => { da = null; f.classList.remove('mano'); f.style.transform = ''; calendario.classList.remove('sopra'); };
    f.addEventListener('pointerdown', e => { mosso = false; if (e.pointerType === 'touch' || e.button || f.disabled) return; da = [e.clientX, e.clientY]; f.setPointerCapture(e.pointerId); });
    f.addEventListener('pointermove', e => {
      if (!da) return;
      const x = e.clientX - da[0], y = e.clientY - da[1];
      if (!mosso && Math.hypot(x, y) < 6) return;
      if (!mosso) zitti();
      mosso = true;
      f.classList.add('mano');
      f.style.transform = `translate(${x}px, ${y}px) rotate(2deg)`;
      calendario.classList.toggle('sopra', sopra(e));
    });
    f.addEventListener('pointerup', e => { if (!da) return; const dentro = mosso && sopra(e); lascia(); if (dentro) posa(n); else if (mosso) invita(); });
    f.addEventListener('pointercancel', lascia);
    f.addEventListener('click', () => { if (!mosso && !f.disabled) posa(n); mosso = false; });
  });

  ['Tutti', ...CLIENTI.map(c => c.split(' ')[0])].forEach((nome, i) => $('clienti').append(bottone(nome, '', () => filtra(i ? i - 1 : null))));
  scrivi(...INIZIO);
  // L'invito parte quando i fogli arrivano sullo schermo.
  new IntersectionObserver((v, o) => { if (v[0].isIntersecting) { o.disconnect(); invita(); } }, { threshold: .6 }).observe($('fogli'));
}
