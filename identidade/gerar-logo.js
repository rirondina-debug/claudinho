// Gera o logo da Oficina do Mineiro em SVG, com o texto convertido em contornos
// (não depende de fonte instalada). Uso: npm run logo
const fs = require('fs');
const path = require('path');
const opentype = require('opentype.js');

const out = process.argv[2] || __dirname;
const fontDir = (pkg) => path.join(__dirname, 'node_modules/@fontsource', pkg, 'files');
const carregar = (f) => { const b = fs.readFileSync(f); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const anton = carregar(path.join(fontDir('anton'), 'anton-latin-400-normal.woff'));
const oswald = carregar(path.join(fontDir('oswald'), 'oswald-latin-700-normal.woff'));

const PRETO = '#141414';
const VERMELHO = '#A3302B';
const BRANCO = '#FFFFFF';

// Texto com espaçamento entre letras -> { d, width, top, bottom }
function texto(font, str, size, tracking = 0) {
  const scale = size / font.unitsPerEm;
  let x = 0;
  const paths = [];
  let y1 = Infinity, y2 = -Infinity;
  const glyphs = [...str].map((c) => font.charToGlyph(c)); // sem ligaduras/shaping
  glyphs.forEach((g, i) => {
    const p = g.getPath(x, 0, size);
    const bb = p.getBoundingBox();
    if (p.commands.length) { y1 = Math.min(y1, bb.y1); y2 = Math.max(y2, bb.y2); }
    paths.push(p.toPathData(2));
    x += g.advanceWidth * scale;
    if (i < glyphs.length - 1) x += tracking;
  });
  return { d: paths.join(''), width: x, top: y1, bottom: y2 };
}

// Posiciona um texto centralizado em cx, com o topo das letras em y
function colocar(t, cx, yTopo, cor) {
  const dx = (cx - t.width / 2).toFixed(2);
  const dy = (yTopo - t.top).toFixed(2);
  return `<path transform="translate(${dx} ${dy})" fill="${cor}" d="${t.d}"/>`;
}

function logo({ corTexto, corFaixa, corTextoFaixa, fundo }) {
  const mineiro = texto(anton, 'MINEIRO', 200, 6);
  const W = mineiro.width;
  const capM = mineiro.bottom - mineiro.top;

  // "OFICINA DO": ocupa ~58% da largura de MINEIRO, letras bem espaçadas
  let ofSize = 40;
  const ofTrack = (s) => s * 0.55;
  let oficina = texto(oswald, 'OFICINA DO', ofSize, ofTrack(ofSize));
  ofSize *= (W * 0.58) / oficina.width;
  oficina = texto(oswald, 'OFICINA DO', ofSize, ofTrack(ofSize));
  const capOf = oficina.bottom - oficina.top;

  // faixa vermelha um pouco mais larga que MINEIRO
  const faixaW = W * 1.0;
  const faixaH = capM * 0.36;
  let mgSize = 30;
  const mgTrack = (s) => s * 0.42;
  let mg = texto(oswald, 'MECÂNICA EM GERAL', mgSize, mgTrack(mgSize));
  mgSize *= (faixaW * 0.84) / mg.width;
  mg = texto(oswald, 'MECÂNICA EM GERAL', mgSize, mgTrack(mgSize));
  const capMg = mg.bottom - mg.top;

  const pad = 24;
  const gap1 = capM * 0.16; // entre OFICINA DO e MINEIRO
  const gap2 = capM * 0.14; // entre MINEIRO e faixa
  const largura = W + pad * 2;
  const cx = largura / 2;
  let y = pad;
  const partes = [];
  partes.push(colocar(oficina, cx, y, corTexto));
  y += capOf + gap1;
  partes.push(colocar(mineiro, cx, y, corTexto));
  y += capM + gap2;
  const fx = cx - faixaW / 2;
  partes.push(`<rect x="${fx.toFixed(2)}" y="${y.toFixed(2)}" width="${faixaW.toFixed(2)}" height="${faixaH.toFixed(2)}" fill="${corFaixa}"/>`);
  partes.push(colocar(mg, cx, y + (faixaH - capMg) / 2, corTextoFaixa));
  y += faixaH + pad;

  const altura = y;
  const bg = fundo ? `<rect width="100%" height="100%" fill="${fundo}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largura.toFixed(0)} ${altura.toFixed(0)}" width="${largura.toFixed(0)}" height="${altura.toFixed(0)}" role="img" aria-label="Oficina do Mineiro - Mecânica em Geral">${bg}${partes.join('')}</svg>\n`;
}

// Ícone quadrado (app no celular / favicon): "M" grande sobre a faixa vermelha
function icone() {
  const S = 512;
  const m = texto(anton, 'M', 330, 0);
  const cap = m.bottom - m.top;
  const faixaH = 96;
  const total = cap + 28 + faixaH;
  const y0 = (S - total) / 2;
  let mgSize = 40;
  let mg = texto(oswald, 'MINEIRO', mgSize, mgSize * 0.35);
  mgSize *= (S * 0.62) / mg.width;
  mg = texto(oswald, 'MINEIRO', mgSize, mgSize * 0.35);
  const capMg = mg.bottom - mg.top;
  const fy = y0 + cap + 28;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" role="img" aria-label="Oficina do Mineiro">` +
    `<rect width="${S}" height="${S}" rx="96" fill="${PRETO}"/>` +
    colocar(m, S / 2, y0, BRANCO) +
    `<rect x="${S * 0.14}" y="${fy}" width="${S * 0.72}" height="${faixaH}" fill="${VERMELHO}"/>` +
    colocar(mg, S / 2, fy + (faixaH - capMg) / 2, BRANCO) +
    `</svg>\n`;
}

fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'logo.svg'), logo({ corTexto: PRETO, corFaixa: VERMELHO, corTextoFaixa: BRANCO }));
fs.writeFileSync(path.join(out, 'logo-negativo.svg'), logo({ corTexto: BRANCO, corFaixa: VERMELHO, corTextoFaixa: BRANCO }));
fs.writeFileSync(path.join(out, 'icone.svg'), icone());
console.log('ok');
