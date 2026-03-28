/* ─────────────────────────────────────────
   Método ROTA · Gestor de Milhas
   script.js
───────────────────────────────────────── */

/* ── Dados dos programas ── */
const PS = [
  { id: 'azul',   name: 'Tudo Azul',  color: '#1D9E75', cpm: 15.5 },
  { id: 'latam',  name: 'Latam Pass', color: '#4d9ef7', cpm: 25   },
  { id: 'smiles', name: 'Smiles',     color: '#e05b8a', cpm: 15   },
  { id: 'esfera', name: 'Esfera',     color: '#9b7ef8', cpm: 20   },
  { id: 'livelo', name: 'Livelo',     color: '#f07c3f', cpm: 18   },
  { id: 'atomos', name: 'C6 Átomos',  color: '#f5c518', cpm: 17   },
];

/* CPM [faixa ótima, faixa aceitável] por programa */
const CPM_REF = {
  azul:   [17, 22],
  smiles: [16, 21],
  latam:  [26, 32],
  tap:    [45, 55],
};

/* ── Quiz ── */
const CORRECT = [1, 2, 1, 1, 2];
const FB = [
  {
    ok: 'Correto! Pontos de bancos fluem apenas para programas das cias aéreas — sentido único.',
    ko: 'Não. Pontos de bancos só vão para programas de cias aéreas (Smiles, TudoAzul, Latam, TAP).',
  },
  {
    ok: 'Perfeito! R$ 200 ÷ 20 milheiros = R$ 10,00 por milheiro.',
    ko: '20.000 pontos = 20 milheiros. R$ 200 ÷ 20 = R$ 10,00.',
  },
  {
    ok: 'Exato! Bônus de 100% dobra cada ponto. 10.000 × 2 = 20.000 milhas Smiles.',
    ko: 'Bônus de 100% = dobrar. 10.000 × (1+1) = 20.000 milhas.',
  },
  {
    ok: 'Correto! 60 × R$ 16 = R$ 960 > R$ 900. Venda e compre no dinheiro.',
    ko: '60 milheiros × R$ 16 = R$ 960. Passagem = R$ 900. R$ 960 > R$ 900 → melhor vender.',
  },
  {
    ok: 'Isso! As três alavancas combinadas são o teto do acúmulo por compra.',
    ko: 'O cartão sozinho é a alavanca mais fraca. O pico é: portal + cartão + bônus de transferência.',
  },
];
const LN = ['Ecossistema', 'Milheiro e CPM', 'Bonificação', 'Emitir ou vender', '3 alavancas'];

/* ── Estado ── */
let pts = {};
PS.forEach(p => pts[p.id] = 0);
let sc = {};

/* ── LocalStorage ── */
function lsG(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsS(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
const saved = lsG('mls6');
if (saved) { try { pts = JSON.parse(saved); } catch (e) {} }

/* ── Formatação ── */
function fmt(n) { return Math.round(n).toLocaleString('pt-BR'); }
function fR(n)  { return 'R$ ' + n.toFixed(2).replace('.', ','); }

/* ─────────────────────────────────────────
   ABA 1 · SALDO
───────────────────────────────────────── */

function buildGrid() {
  const g = document.getElementById('pgrid');
  g.innerHTML = '';
  PS.forEach(p => {
    const v = pts[p.id] || 0, milh = v / 1000, val = milh * p.cpm;
    const d = document.createElement('div');
    d.className = 'pc';
    d.innerHTML = `
      <div class="pc-top">
        <div class="pc-dot" style="background:${p.color}"></div>
        <div class="pc-name">${p.name}</div>
      </div>
      <label>Pontos atuais</label>
      <input type="number" id="i-${p.id}" value="${v || ''}" placeholder="0" min="0"
             oninput="uPt('${p.id}', this.value)">
      <div class="pc-milh" id="v-${p.id}">${v ? milh.toFixed(1) : '—'}</div>
      <div class="pc-ml">milheiros</div>
      <div class="pc-val" id="vl-${p.id}">${v ? '≈ ' + fR(val) : ''}</div>`;
    g.appendChild(d);
  });
}

function uPt(id, val) {
  pts[id] = parseFloat(val) || 0;
  const p = PS.find(x => x.id === id), milh = pts[id] / 1000;
  document.getElementById('v-' + id).textContent  = pts[id] ? milh.toFixed(1) : '—';
  document.getElementById('vl-' + id).textContent = pts[id] ? '≈ ' + fR(milh * p.cpm) : '';
  lsS('mls6', JSON.stringify(pts));
  uSum(); uBars(); uInsights(); uScore();
}

function uSum() {
  const tot    = Object.values(pts).reduce((a, b) => a + b, 0);
  const valTot = PS.reduce((a, p) => a + ((pts[p.id] || 0) / 1000) * p.cpm, 0);
  document.getElementById('m-pts').textContent  = fmt(tot);
  document.getElementById('m-milh').textContent = (tot / 1000).toFixed(1);
  document.getElementById('m-val').textContent  = fR(valTot);
}

function uBars() {
  const mx = Math.max(...Object.values(pts), 1);
  const c  = document.getElementById('bars');
  c.innerHTML = '';
  PS.forEach(p => {
    const v = pts[p.id] || 0, pc = (v / mx * 100).toFixed(1);
    c.innerHTML += `
      <div class="brow">
        <div class="bpn">${p.name}</div>
        <div class="btr"><div class="bf" style="width:${pc}%;background:${p.color}"></div></div>
        <div class="bval">${v > 0 ? fmt(v) : '—'}</div>
      </div>`;
  });
}

function uInsights() {
  const panel = document.getElementById('ins-panel');
  const tot   = Object.values(pts).reduce((a, b) => a + b, 0);
  const ativ  = PS.filter(p => pts[p.id] > 0);
  panel.innerHTML = '';

  if (tot === 0) {
    panel.innerHTML = '<div class="hint">Insira seus pontos acima para receber insights automáticos sobre o seu saldo.</div>';
    return;
  }

  const ins  = [];
  const maxP = PS.reduce((a, b) => (pts[b.id] || 0) > (pts[a.id] || 0) ? b : a, PS[0]);
  const maxM = pts[maxP.id] || 0;
  const NAC  = 30000, INT = 90000;

  /* Meta de viagem */
  if (maxM >= INT) {
    ins.push({ t: 'good', i: '✈', h: 'Milhas para viagem internacional', d: `${maxP.name} com ${fmt(maxM)} pontos. Passagens internacionais exigem ~90 milheiros ida e volta — você já passou dessa marca.` });
  } else if (maxM >= NAC) {
    ins.push({ t: 'good', i: '✈', h: 'Milhas para viagem nacional', d: `${maxP.name} com ${fmt(maxM)} pontos (${(maxM / 1000).toFixed(0)} mil). Passagens nacionais exigem ~30 milheiros ida e volta.` });
  } else {
    ins.push({ t: 'info', i: '🎯', h: 'Meta: viagem nacional', d: `Faltam ${fmt(NAC - maxM)} pontos no ${maxP.name} para uma viagem nacional ida e volta.` });
  }

  /* Diversificação */
  if (ativ.length >= 2) {
    const share = (maxM / tot) * 100;
    if (share > 70) {
      ins.push({ t: 'warn', i: '⚠', h: `${maxP.name} com ${share.toFixed(0)}% do total`, d: 'Concentração alta em um programa aumenta o risco de expiração. Diversifique o acúmulo.', a: { l: 'Ver calculadoras →', fn: 'sTabById("calc")' } });
    } else {
      ins.push({ t: 'good', i: '⚖', h: 'Saldo bem distribuído', d: `${ativ.length} programas ativos. Boa diversificação reduz o risco de expiração em massa.` });
    }
  }

  /* Valor parado */
  const valTot = PS.reduce((a, p) => a + ((pts[p.id] || 0) / 1000) * p.cpm, 0);
  if (valTot >= 1500) {
    ins.push({ t: 'warn', i: '💰', h: `${fR(valTot)} em milhas parados`, d: 'Valor expressivo. Acima de R$ 1.500 vale avaliar emissão ou venda antes que pontos expirem.', a: { l: 'Calcular emissão →', fn: 'sTabById("calc")' } });
  }

  /* Programas inativos */
  const inat = PS.filter(p => !pts[p.id] || pts[p.id] === 0);
  if (inat.length > 0 && ativ.length > 0) {
    ins.push({ t: 'info', i: '📋', h: 'Programas sem saldo', d: `${inat.map(p => p.name).join(', ')} — cadastro gratuito e pode valer acumular mesmo que pouco.` });
  }

  ins.forEach(x => {
    const div = document.createElement('div');
    div.className = 'ins ' + x.t;
    div.innerHTML = `
      <div class="ins-ico">${x.i}</div>
      <div>
        <div class="ins-title">${x.h}</div>
        <div class="ins-desc">${x.d}</div>
        ${x.a ? `<span class="ins-act" onclick="${x.a.fn}">${x.a.l}</span>` : ''}
      </div>`;
    panel.appendChild(div);
  });
}

function uScore() {
  const tot   = Object.values(pts).reduce((a, b) => a + b, 0);
  const ativ  = PS.filter(p => pts[p.id] > 0).length;
  const wrap  = document.getElementById('score-wrap');
  const mse   = document.getElementById('m-score');
  const msl   = document.getElementById('m-score-lbl');

  if (tot === 0) {
    mse.textContent = '—'; mse.style.color = 'var(--tx3)';
    msl.textContent = 'insira seus dados';
    wrap.style.display = 'none';
    return;
  }

  wrap.style.display = 'flex';
  let score = 20;
  const bd = [{ l: 'Base', v: 20 }];

  const dv = Math.min(ativ * 7, 20);
  score += dv; bd.push({ l: 'Diversificação', v: dv });

  const maxM = Math.max(...PS.map(p => pts[p.id] || 0));
  const vv   = Math.min(Math.round((maxM / 30000) * 30), 30);
  score += vv; bd.push({ l: 'Volume', v: vv });

  const share = maxM / tot;
  const cv    = share < .5 ? 30 : share < .7 ? 18 : 8;
  score += cv; bd.push({ l: 'Distribuição', v: cv });

  score = Math.min(score, 100);
  const color = score >= 70 ? 'var(--teal)' : score >= 40 ? 'var(--amber)' : 'var(--red)';
  const label = score >= 70 ? 'Eficiência alta' : score >= 40 ? 'Eficiência média' : 'Atenção necessária';

  document.getElementById('sc-num').textContent = score;
  document.getElementById('sc-num').style.color = color;
  document.getElementById('sc-fill').style.cssText = `width:${score}%;background:${color}`;
  document.getElementById('sc-bd').innerHTML = bd.map(b => `<div class="sc-item">${b.l}: <span>${b.v}</span></div>`).join('');
  mse.textContent = score; mse.style.color = color;
  msl.textContent = label;
}

/* ─────────────────────────────────────────
   ABA 2 · CALCULADORAS
───────────────────────────────────────── */

function cCPM() {
  const v    = parseFloat(document.getElementById('cv').value)    || 0;
  const p    = parseFloat(document.getElementById('cp').value)    || 0;
  const b    = parseFloat(document.getElementById('cb').value)    || 0;
  const prog = document.getElementById('cprog').value;
  const r    = document.getElementById('cr');
  const vd   = document.getElementById('cpm-verdict');

  if (!v || !p) {
    r.innerHTML = '<div class="hint">Preencha os campos para calcular.</div>';
    vd.innerHTML = '';
    return;
  }

  const milh = p / 1000, cpmB = v / milh;
  const totB = p * (1 + b / 100), mB = totB / 1000, cpmO = v / mB;
  const bdg  = cpmO <= 17
    ? '<span class="bdg bdg-g">Ótimo</span>'
    : cpmO <= 26
      ? '<span class="bdg bdg-m">Razoável</span>'
      : '<span class="bdg bdg-b">Caro</span>';

  r.innerHTML = `
    <div class="rrow"><span class="rl">CPM bruto (sem bônus)</span><span class="rv">R$ ${cpmB.toFixed(2)}</span></div>
    <div class="rrow"><span class="rl">Total de milhas com bônus</span><span class="rv">${fmt(totB)}</span></div>
    <hr class="rdv">
    <div class="rrow"><span class="rl">CPM otimizado</span><span class="rv g">R$ ${cpmO.toFixed(2)} ${bdg}</span></div>`;

  vd.innerHTML = '';
  if (prog && CPM_REF[prog]) {
    const [good, ok] = CPM_REF[prog];
    const pname = document.getElementById('cprog').options[document.getElementById('cprog').selectedIndex].text.split('(')[0].trim();
    if (cpmO <= good) {
      vd.innerHTML = `<div class="verdict v-go"><div class="vd-title g">✅ Vale comprar / transferir agora</div><div class="vd-desc">CPM de R$ ${cpmO.toFixed(2)} está dentro da faixa excelente para ${pname} (referência: até R$ ${good}). Boa janela de compra.</div></div>`;
    } else if (cpmO <= ok) {
      vd.innerHTML = `<div class="verdict v-wait"><div class="vd-title w">⚠️ Razoável — aguarde bônus se puder</div><div class="vd-desc">CPM de R$ ${cpmO.toFixed(2)} está acima da faixa ideal (até R$ ${good}). Se houver promoção de bônus em breve, espere para reduzir o custo.</div></div>`;
    } else {
      vd.innerHTML = `<div class="verdict v-no"><div class="vd-title r">🚫 Não compre agora</div><div class="vd-desc">CPM de R$ ${cpmO.toFixed(2)} está caro para ${pname} (referência: até R$ ${ok}). Aguarde promoção de bônus ou outra fonte de pontos.</div></div>`;
    }
  }
}

function cEm() {
  const s   = document.getElementById('ep').value;
  const m   = parseFloat(document.getElementById('em').value)   || 0;
  const pr  = parseFloat(document.getElementById('epr').value)  || 0;
  const hot = parseFloat(document.getElementById('ehot').value) || 0;
  const r   = document.getElementById('er');
  const vd  = document.getElementById('em-verdict');

  document.getElementById('ecw').style.display = s === 'custom' ? 'block' : 'none';
  let cpm = s === 'custom'
    ? (parseFloat(document.getElementById('ecc').value) || 0)
    : parseFloat(s) || 0;

  if (!s || !m || !cpm) {
    r.innerHTML = '<div class="hint">Preencha os campos para calcular.</div>';
    vd.innerHTML = '';
    return;
  }

  const milh     = m / 1000;
  const custo    = milh * cpm;
  const valVenda = hot ? milh * hot : 0;

  r.innerHTML = `
    <div class="rrow"><span class="rl">Milheiros necessários</span><span class="rv">${milh.toFixed(1)}</span></div>
    <div class="rrow"><span class="rl">CPM utilizado</span><span class="rv">R$ ${cpm.toFixed(2)}</span></div>
    <hr class="rdv">
    <div class="rrow"><span class="rl">Custo equivalente da emissão</span><span class="rv g">${fR(custo)}</span></div>
    ${pr  ? `<div class="rrow"><span class="rl">Preço em dinheiro</span><span class="rv">${fR(pr)}</span></div>` : ''}
    ${hot ? `<div class="rrow"><span class="rl">Receita de venda (HotMilhas)</span><span class="rv">${fR(valVenda)}</span></div>` : ''}`;

  vd.innerHTML = '';
  if (!pr && !hot) return;

  if (hot && pr) {
    if (valVenda > pr) {
      vd.innerHTML = `<div class="verdict v-no"><div class="vd-title r">💸 Venda as milhas — não emita</div><div class="vd-desc">Vendendo você recebe ${fR(valVenda)}, paga a passagem (${fR(pr)}) e ainda <strong>sobram ${fR(valVenda - pr)}</strong>. Emitir equivale a ${fR(custo)} — menor retorno.</div></div>`;
    } else if (custo < pr) {
      vd.innerHTML = `<div class="verdict v-emit"><div class="vd-title t">✅ Emita com milhas — é mais barato</div><div class="vd-desc">Emitir custa ${fR(custo)} vs ${fR(pr)} em dinheiro. Economia de <strong>${fR(pr - custo)}</strong>. A venda (${fR(valVenda)}) não supera o preço da passagem.</div></div>`;
    } else {
      vd.innerHTML = `<div class="verdict v-wait"><div class="vd-title w">⚖️ Resultado similar — use como preferir</div><div class="vd-desc">Emitir (${fR(custo)}), comprar no dinheiro (${fR(pr)}) e vender (${fR(valVenda)}) têm resultado próximo. Nenhuma opção tem vantagem clara.</div></div>`;
    }
  } else if (pr) {
    if (custo < pr) {
      vd.innerHTML = `<div class="verdict v-emit"><div class="vd-title t">✅ Emita com milhas — economia de ${fR(pr - custo)}</div><div class="vd-desc">Emitir equivale a ${fR(custo)}, contra ${fR(pr)} em dinheiro. Informe o preço da HotMilhas para análise completa.</div></div>`;
    } else {
      vd.innerHTML = `<div class="verdict v-wait"><div class="vd-title w">⚠️ Emitir não é vantajoso aqui</div><div class="vd-desc">Emitir equivale a ${fR(custo)}, mas a passagem custa ${fR(pr)} em dinheiro — sem vantagem clara. Verifique CPM menor ou informe o valor HotMilhas.</div></div>`;
    }
  }
}

function simC() {
  const v = parseFloat(document.getElementById('sv').value) || 0;
  const p = parseFloat(document.getElementById('sp').value) || 0;
  document.getElementById('so').textContent = v && p
    ? 'R$ ' + (v / (p / 1000)).toFixed(2) + '/mil'
    : 'CPM: —';
}

/* ─────────────────────────────────────────
   ABA 3 · INICIANTES
───────────────────────────────────────── */

function buildNav() {
  const n = document.getElementById('lnav');
  n.innerHTML = '';
  LN.forEach((l, i) => {
    const b = document.createElement('button');
    b.className  = 'lnb' + (i === 0 ? ' on' : '');
    b.textContent = (i + 1) + '. ' + l;
    b.onclick = () => goL(i);
    n.appendChild(b);
  });
}

function goL(i) {
  document.querySelectorAll('.les').forEach(l => l.classList.remove('on'));
  document.querySelectorAll('.lnb').forEach(b => b.classList.remove('on'));
  document.getElementById('l' + i).classList.add('on');
  document.querySelectorAll('.lnb')[i].classList.add('on');
  document.getElementById('pf').style.width = ((i + 1) / 5 * 100) + '%';
  document.getElementById('pl').textContent  = '0' + (i + 1) + ' / 05';
}

function ans(qid, idx) {
  const qb = document.getElementById('qb' + qid);
  if (qb.dataset.done) return;
  qb.dataset.done = '1';
  qb.querySelectorAll('.qo').forEach(o => o.classList.add('dis'));
  const ok = idx === CORRECT[qid];
  qb.querySelectorAll('.qo')[idx].classList.add(ok ? 'ok' : 'ko');
  sc[qid] = ok;
  const fb = document.getElementById('f' + qid);
  fb.textContent = (ok ? '✓ ' : '✗ ') + (ok ? FB[qid].ok : FB[qid].ko);
  fb.className   = 'qfb on ' + (ok ? 'ok-t' : 'ko-t');
  if (qid === 4) showFin();
}

function showFin() {
  const cor = Object.values(sc).filter(Boolean).length;
  const msg = cor === 5
    ? 'Domínio completo — você fala a língua das milhas.'
    : cor >= 3
      ? 'Bom resultado! Revise as questões erradas.'
      : 'Continue revisando — os conceitos chegam com prática.';
  const el = document.getElementById('fin');
  el.style.display = 'block';
  el.innerHTML = `<div class="fin"><div class="fin-n">${cor}/5</div><div class="fin-m">${msg}</div><button class="fin-btn" onclick="resetQ()">Refazer quiz</button></div>`;
}

function resetQ() {
  sc = {};
  document.getElementById('fin').style.display = 'none';
  for (let i = 0; i < 5; i++) {
    const qb = document.getElementById('qb' + i);
    delete qb.dataset.done;
    qb.querySelectorAll('.qo').forEach(o => o.classList.remove('ok', 'ko', 'dis'));
    const fb = document.getElementById('f' + i);
    fb.className   = 'qfb';
    fb.textContent = '';
    setQ(i);
  }
  goL(0);
}

function setQ(qid) {
  document.getElementById('qb' + qid).querySelectorAll('.qo')
    .forEach((o, i) => o.onclick = () => ans(qid, i));
}

/* ─────────────────────────────────────────
   NAVEGAÇÃO · ROTA Banner + Tabs
───────────────────────────────────────── */

function toggleRota(key) {
  const d    = document.getElementById('rd-' + key);
  const s    = document.getElementById('rs-' + key);
  const open = d.classList.contains('show');
  document.querySelectorAll('.rs-detail').forEach(x => x.classList.remove('show'));
  document.querySelectorAll('.rs').forEach(x => x.classList.remove('open'));
  if (!open) { d.classList.add('show'); s.classList.add('open'); }
}

function highlightRota(tab) {
  document.querySelectorAll('.rs').forEach(s => s.classList.remove('open'));
  document.querySelectorAll('.rs-detail').forEach(d => d.classList.remove('show'));
  const map = { saldo: 'r', calc: 'o', intro: 'a' };
  const key = map[tab];
  if (key) {
    document.getElementById('rs-' + key).classList.add('open');
    document.getElementById('rd-' + key).classList.add('show');
  }
}

function sTab(n, btn) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('on'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('on'));
  document.getElementById('pg-' + n).classList.add('on');
  btn.classList.add('on');
  highlightRota(n);
}

function sTabById(n) {
  sTab(n, document.getElementById('tab-' + n));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ── Init ── */
buildGrid();
uSum();
uBars();
uInsights();
uScore();
buildNav();
for (let i = 0; i < 5; i++) setQ(i);
highlightRota('saldo');
