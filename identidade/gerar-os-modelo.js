// Gera a Ordem de Serviço em PDF.
// Hoje: gera um MODELO com dados fictícios (npm run os -> os-modelo.pdf).
// Depois: a função gerarOS(os, destino) será usada pelo servidor do sistema.
const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const SVGtoPDF = require('svg-to-pdfkit');

const COR = { preto: '#141414', vermelho: '#A3302B', cinza: '#6B6B6B', linha: '#D4D4D4', fundo: '#F4F4F4', branco: '#FFFFFF' };
const fonte = (pkg, arq) => path.join(__dirname, 'node_modules/@fontsource', pkg, 'files', arq);
const LOGO = fs.readFileSync(path.join(__dirname, 'logo.svg'), 'utf8');

const reais = (centavos) => (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const data = (d) => d.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });

function gerarOS(os, destino) {
  const doc = new PDFDocument({ size: 'A4', margin: 36, info: { Title: `OS ${os.numero} - Oficina do Mineiro`, Author: 'Oficina do Mineiro' } });
  doc.pipe(fs.createWriteStream(destino));
  doc.registerFont('texto', fonte('inter', 'inter-latin-400-normal.woff'));
  doc.registerFont('texto-forte', fonte('inter', 'inter-latin-700-normal.woff'));
  doc.registerFont('titulo', fonte('oswald', 'oswald-latin-700-normal.woff'));
  doc.registerFont('destaque', fonte('anton', 'anton-latin-400-normal.woff'));

  const E = 36; // margem esquerda
  const L = doc.page.width - 72; // largura útil
  const D = E + L; // borda direita

  // ---------- Cabeçalho ----------
  SVGtoPDF(doc, LOGO, E, 30, { width: 190, preserveAspectRatio: 'xMinYMin meet' });
  const o = os.oficina;
  doc.font('destaque').fontSize(20).fillColor(COR.preto).text('ORDEM DE SERVIÇO', E, 34, { width: L, align: 'right' });
  doc.font('destaque').fontSize(26).fillColor(COR.vermelho).text(`Nº ${os.numero}`, E, 58, { width: L, align: 'right' });
  doc.font('texto').fontSize(8.5).fillColor(COR.cinza)
    .text(o.endereco, E, 96, { width: L, align: 'right' })
    .text(`WhatsApp ${o.telefone}  ·  CNPJ ${o.cnpj}`, { width: L, align: 'right' })
    .text(`Entrada: ${data(os.entrada)}   ·   Previsão: ${data(os.previsao)}`, { width: L, align: 'right' });
  let y = 134;
  doc.rect(E, y, L, 3).fill(COR.vermelho);
  y += 12;

  // ---------- Blocos auxiliares ----------
  const tituloBloco = (titulo, x, yy, w) => {
    doc.rect(x, yy, w, 16).fill(COR.preto);
    doc.font('titulo').fontSize(9).fillColor(COR.branco).text(titulo, x + 6, yy + 3, { width: w - 12, characterSpacing: 1.2, lineBreak: false });
    return yy + 16;
  };
  const campos = (pares, x, yy, w) => {
    const rot = 62;
    pares.forEach(([r, v]) => {
      doc.font('texto-forte').fontSize(8).fillColor(COR.cinza).text(r, x + 6, yy + 5, { width: rot, lineBreak: false });
      doc.font('texto').fontSize(9).fillColor(COR.preto).text(v || '—', x + 6 + rot, yy + 4.5, { width: w - rot - 12, lineBreak: false, ellipsis: true });
      yy += 17;
      doc.moveTo(x, yy).lineTo(x + w, yy).lineWidth(0.5).strokeColor(COR.linha).stroke();
    });
    return yy;
  };

  // ---------- Cliente | Veículo ----------
  const meio = L / 2 - 6;
  const c = os.cliente, v = os.veiculo;
  let y1 = tituloBloco('CLIENTE', E, y, meio);
  y1 = campos([['Nome', c.nome], ['Telefone', c.telefone], ['CPF/CNPJ', c.documento], ['Endereço', c.endereco]], E, y1, meio);
  let y2 = tituloBloco('VEÍCULO', E + meio + 12, y, meio);
  y2 = campos([['Placa', v.placa], ['Veículo', `${v.marca} ${v.modelo}`], ['Ano / Cor', `${v.ano} · ${v.cor}`], ['KM entrada', v.km.toLocaleString('pt-BR')]], E + meio + 12, y2, meio);
  y = Math.max(y1, y2) + 12;

  // ---------- Defeito relatado ----------
  y = tituloBloco('DEFEITO RELATADO PELO CLIENTE', E, y, L);
  doc.font('texto').fontSize(9).fillColor(COR.preto);
  const hDef = doc.heightOfString(os.defeito, { width: L - 12 }) + 10;
  doc.rect(E, y, L, hDef).fill(COR.fundo);
  doc.fillColor(COR.preto).text(os.defeito, E + 6, y + 5, { width: L - 12 });
  y += hDef + 12;

  // ---------- Tabelas ----------
  const tabela = (titulo, colunas, linhas, yy) => {
    yy = tituloBloco(titulo, E, yy, L);
    let x = E;
    doc.rect(E, yy, L, 15).fill(COR.fundo);
    colunas.forEach((col) => {
      doc.font('texto-forte').fontSize(7.5).fillColor(COR.cinza).text(col.nome, x + 6, yy + 4, { width: col.w - 12, align: col.align || 'left', lineBreak: false });
      x += col.w;
    });
    yy += 15;
    linhas.forEach((ln) => {
      let xx = E;
      ln.forEach((cel, i) => {
        doc.font(i === ln.length - 1 && colunas[i].align === 'right' ? 'texto-forte' : 'texto').fontSize(9).fillColor(COR.preto)
          .text(cel, xx + 6, yy + 4.5, { width: colunas[i].w - 12, align: colunas[i].align || 'left', lineBreak: false, ellipsis: true });
        xx += colunas[i].w;
      });
      yy += 18;
      doc.moveTo(E, yy).lineTo(D, yy).lineWidth(0.5).strokeColor(COR.linha).stroke();
    });
    return yy + 12;
  };

  y = tabela('SERVIÇOS (MÃO DE OBRA)',
    [{ nome: 'DESCRIÇÃO', w: L - 100 }, { nome: 'VALOR', w: 100, align: 'right' }],
    os.servicos.map((s) => [s.descricao, reais(s.valor)]), y);

  y = tabela('PEÇAS FORNECIDAS PELA OFICINA',
    [{ nome: 'QTD', w: 40, align: 'center' }, { nome: 'DESCRIÇÃO', w: L - 240 }, { nome: 'UNITÁRIO', w: 100, align: 'right' }, { nome: 'TOTAL', w: 100, align: 'right' }],
    os.pecas.map((p) => [String(p.qtd), p.descricao, reais(p.valor), reais(p.qtd * p.valor)]), y);

  if (os.pecasCliente.length) {
    y = tabela('PEÇAS TRAZIDAS PELO CLIENTE',
      [{ nome: 'QTD', w: 40, align: 'center' }, { nome: 'DESCRIÇÃO', w: L - 40 }],
      os.pecasCliente.map((p) => [String(p.qtd), p.descricao]), y);
    doc.font('texto').fontSize(7.5).fillColor(COR.cinza)
      .text('Peças trazidas pelo cliente não têm garantia da oficina. A garantia cobre apenas a mão de obra de instalação.', E, y - 8, { width: L });
    y += 8;
  }

  // ---------- Pagamento (esq.) | Totais (dir.) ----------
  const totServ = os.servicos.reduce((s, x) => s + x.valor, 0);
  const totPecas = os.pecas.reduce((s, x) => s + x.qtd * x.valor, 0);
  const total = totServ + totPecas - os.desconto;
  const wTot = 220;
  const xTot = D - wTot;
  let yt = y;
  [['Mão de obra', reais(totServ)], ['Peças', reais(totPecas)], ['Desconto', os.desconto ? '− ' + reais(os.desconto) : '—']].forEach(([r, val]) => {
    doc.font('texto').fontSize(9).fillColor(COR.cinza).text(r, xTot + 8, yt + 4, { width: 100 });
    doc.font('texto-forte').fontSize(9).fillColor(COR.preto).text(val, xTot, yt + 4, { width: wTot - 8, align: 'right' });
    yt += 17;
    doc.moveTo(xTot, yt).lineTo(D, yt).lineWidth(0.5).strokeColor(COR.linha).stroke();
  });
  doc.rect(xTot, yt + 4, wTot, 30).fill(COR.vermelho);
  doc.font('titulo').fontSize(11).fillColor(COR.branco).text('TOTAL', xTot + 10, yt + 12, { characterSpacing: 1.5 });
  doc.font('destaque').fontSize(18).fillColor(COR.branco).text(reais(total), xTot, yt + 8, { width: wTot - 10, align: 'right' });
  yt += 34;

  const wPag = L - wTot - 16;
  let yp = tituloBloco('PAGAMENTO', E, y, wPag);
  const qr = 62;
  doc.rect(E + 6, yp + 6, qr, qr).lineWidth(1).dash(3, { space: 2 }).strokeColor(COR.cinza).stroke().undash();
  doc.font('texto').fontSize(6.5).fillColor(COR.cinza).text('QR Code Pix\n(gerado pelo sistema)', E + 6, yp + 26, { width: qr, align: 'center' });
  doc.font('texto-forte').fontSize(9).fillColor(COR.preto).text('Pague com Pix', E + qr + 16, yp + 8);
  doc.font('texto').fontSize(8.5).fillColor(COR.preto)
    .text(`Chave: ${o.chavePix}`, E + qr + 16, yp + 22, { width: wPag - qr - 22 })
    .text(`Forma combinada: ${os.formaPagamento}`, { width: wPag - qr - 22 });
  yp += qr + 12;
  y = Math.max(yt, yp) + 14;

  // ---------- Garantia ----------
  y = tituloBloco('GARANTIA', E, y, L);
  doc.font('texto').fontSize(8).fillColor(COR.preto).text(
    `Serviços e peças fornecidas pela oficina têm garantia de 90 dias a partir da entrega do veículo ` +
    `(válida até ${data(os.garantiaAte)}), conforme o art. 26 do Código de Defesa do Consumidor. ` +
    `A garantia não cobre mau uso, acidentes, desgaste natural ou serviços feitos por terceiros após a entrega. ` +
    `Ao assinar, o cliente aprova o orçamento acima.`,
    E + 6, y + 6, { width: L - 12, lineGap: 1.5 });
  y = doc.y + 34;

  // ---------- Assinaturas ----------
  const wAss = L / 2 - 30;
  [[E, 'Assinatura do cliente'], [D - wAss, 'Oficina do Mineiro']].forEach(([x, r]) => {
    doc.moveTo(x, y).lineTo(x + wAss, y).lineWidth(0.8).strokeColor(COR.preto).stroke();
    doc.font('texto').fontSize(8).fillColor(COR.cinza).text(r, x, y + 4, { width: wAss, align: 'center' });
  });

  // ---------- Rodapé ----------
  doc.font('texto').fontSize(7).fillColor(COR.cinza)
    .text(`OS nº ${os.numero} · emitida em ${data(os.emitidaEm)}${os.modelo ? ' · MODELO COM DADOS FICTÍCIOS' : ''}`, E, doc.page.height - 48, { width: L, align: 'center', lineBreak: false });

  doc.end();
  return total;
}

module.exports = { gerarOS };

// ---------- Execução direta: gera o modelo ----------
if (require.main === module) {
  const hoje = new Date();
  const dias = (n) => new Date(hoje.getTime() + n * 86400000);
  const exemplo = {
    modelo: true,
    numero: '0001',
    entrada: hoje, previsao: dias(2), emitidaEm: hoje, garantiaAte: dias(92),
    oficina: {
      endereco: 'Av. ____________________, nº ___ · Bairro · Cidade/UF',
      telefone: '(00) 00000-0000', cnpj: '00.000.000/0001-00', chavePix: 'CNPJ 00.000.000/0001-00',
    },
    cliente: { nome: 'João Exemplo da Silva', telefone: '(00) 90000-0000', documento: '000.000.000-00', endereco: 'Rua Exemplo, 123 · Centro' },
    veiculo: { placa: 'ABC1D23', marca: 'Volkswagen', modelo: 'Gol 1.0', ano: 2015, cor: 'Prata', km: 152340 },
    defeito: 'Barulho ao frear e luz do óleo acendendo. Cliente pediu também troca de óleo.',
    servicos: [
      { descricao: 'Troca de óleo e filtro', valor: 6000 },
      { descricao: 'Revisão do freio dianteiro (troca de pastilhas e discos)', valor: 18000 },
    ],
    pecas: [
      { qtd: 4, descricao: 'Óleo de motor 5W30 sintético 1L', valor: 3890 },
      { qtd: 1, descricao: 'Filtro de óleo', valor: 3200 },
      { qtd: 1, descricao: 'Jogo de pastilhas de freio dianteiro', valor: 14500 },
    ],
    pecasCliente: [{ qtd: 2, descricao: 'Disco de freio dianteiro' }],
    desconto: 1000,
    formaPagamento: 'Pix na retirada do veículo',
  };
  const destino = path.join(__dirname, 'os-modelo.pdf');
  const total = gerarOS(exemplo, destino);
  console.log('Gerado:', destino, '· total', reais(total));
}
