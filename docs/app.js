import { estimate } from './engine.js';

const $ = id => document.getElementById(id);
const texts = {
  title: ['Custo de impressão 3D', '3D printing costs'],
  intro: ['Ajuste os valores de exemplo para calcular o preço de uma peça ou kit.', 'Edit the sample values to price a single print or a kit.'],
  reset: ['Restaurar exemplo', 'Reset example'],
  confirm: ['Substituir seus valores pelo exemplo?', 'Replace your values with the example?'],
  components: ['Peças e filamento', 'Parts and filament'],
  add: ['Adicionar peça', 'Add part'], part: ['Peça', 'Part'], remove: ['Remover', 'Remove'],
  grams: ['Filamento por peça', 'Filament per part'], kgPrice: ['Preço por kg', 'Price per kg'],
  copies: ['Cópias por kit', 'Copies per kit'], duration: ['Tempo por peça', 'Time per part'],
  hours: ['Horas', 'Hours'], minutes: ['Minutos', 'Minutes'],
  machine: ['Impressora e energia', 'Printer and power'],
  watts: ['Potência média', 'Average power'], kwhPrice: ['Tarifa por kWh', 'Price per kWh'],
  wearPerHour: ['Desgaste por hora', 'Wear per hour'], waste: ['Reserva para perdas', 'Waste allowance'],
  reserveNote: ['A reserva incide sobre filamento, energia e desgaste.', 'The allowance applies to filament, power and wear.'],
  extras: ['Custos por kit', 'Costs per kit'], labor: ['Mão de obra', 'Labor'],
  packing: ['Embalagem', 'Packaging'], other: ['Outros custos', 'Other costs'],
  kits: ['Kits no pedido', 'Kits in order'], selling: ['Preço de venda', 'Pricing'],
  margin: ['Margem', 'Margin'], markup: ['Acréscimo', 'Markup'],
  marginNote: ['O lucro é uma porcentagem do preço pago após o desconto.', 'Profit is a percentage of the price paid after discount.'],
  markupNote: ['O lucro é uma porcentagem do custo de produção do kit.', 'Profit is a percentage of the cost to make one kit.'],
  target: ['Margem desejada', 'Target margin'], targetMarkup: ['Acréscimo desejado', 'Target markup'],
  fee: ['Taxa de venda', 'Selling fee'], discount: ['Desconto ao cliente', 'Customer discount'],
  price: ['Preço sugerido por kit', 'List price per kit'], cost: ['Custo por kit', 'Cost per kit'],
  profit: ['Lucro por kit', 'Profit per kit'], breakdown: ['Composição do custo', 'Cost breakdown'],
  filament: ['Filamento', 'Filament'], energy: ['Energia', 'Electricity'], wear: ['Desgaste', 'Wear'],
  reserve: ['Reserva para perdas', 'Waste allowance'], sale: ['Cliente paga por kit', 'Buyer pays per kit'],
  fees: ['Taxa por kit', 'Fee per kit'], order: ['Total do pedido', 'Order total'],
  orderProfit: ['Lucro do pedido', 'Order profit'], orderCost: ['Custo do pedido', 'Order cost'],
  export: ['Baixar CSV', 'Download CSV'], print: ['Imprimir', 'Print'],
  local: ['Os valores ficam nesta página. Recarregar apaga as alterações.', 'Values stay on this page. Reloading clears your changes.'],
  how: ['Como o preço é calculado?', 'How is the price calculated?'],
  math: ['Um kit reúne todas as peças listadas. Para vender uma única peça, use uma cópia e um kit. O custo inclui filamento pelo peso, consumo de energia, desgaste por hora e a reserva sobre esses três itens. Mão de obra, embalagem e outros custos entram uma vez por kit. A taxa de venda incide sobre o valor após desconto.', 'One kit contains all listed parts. For a single item, use one copy and one kit. Costs include filament by weight, electricity, hourly wear and an allowance on those three items. Labor, packaging and extras are added once per kit. The selling fee applies after the discount.'],
  round: ['O preço sugerido antes do desconto é arredondado para cima ao centavo. Os demais valores são exibidos com duas casas e podem variar por arredondamento. A moeda muda apenas a formatação. Confira seus custos e inclua as taxas aplicáveis.', 'The suggested list price before discount is rounded up to a cent. Other values are displayed to two decimals and may differ due to rounding. Currency only changes formatting. Check your costs and include applicable fees.'],
  feedback: ['Enviar sugestão ↗', 'Give feedback ↗'],
  invalid: ['Confira os campos destacados. Use números positivos ou zero e quantidades inteiras a partir de 1.', 'Check highlighted fields. Use non-negative numbers and whole quantities of at least 1.'],
  impossible: ['A soma da margem e da taxa deve ser menor que 100%.', 'Margin and fee must add up to less than 100%.'],
  empty: ['Informe pelo menos um custo maior que zero.', 'Enter at least one cost above zero.'],
  limit: ['O cálculo ultrapassa o limite. Reduza os valores.', 'Calculation limit exceeded. Reduce the values.'],
  currency: ['Moeda, sem conversão', 'Currency, no conversion'],
  field: ['Item', 'Item'], value: ['Valor', 'Value'], mode: ['Método', 'Method'],
  jump: ['Ver resultado ↓', 'View results ↓']
};
let en = location.search === '?lang=en' || (location.search !== '?lang=pt' && !navigator.language.startsWith('pt'));
let mode = 'margin';
const t = key => texts[key][Number(en)];
const locale = () => en ? 'en-US' : 'pt-BR';
const money = n => n.toLocaleString(locale(), { style: 'currency', currency: $('currency').value });
const paths = {
  reset: 'M3 4v6h6 M3 10a9 9 0 1 1 1 7',
  cube: 'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',
  plus: 'M5 12h14M12 5v14', power: 'M14 2 4 14h7l-1 8 10-12h-7z',
  box: 'M3 9h18v12H3z M2 4h20v5H2z M9 13h6',
  tag: 'M3 3h9l10 10-9 9L3 12z M8 7a1 1 0 1 0 .1 0',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  print: 'M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v8H6z',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3'
};
for (const icon of document.querySelectorAll('[data-icon]')) {
  icon.innerHTML = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="' + paths[icon.dataset.icon] + '"/></svg>';
}

// Layer contours of a fluted vessel, drawn using a rotating polar profile.
const ns = 'http://www.w3.org/2000/svg';
function draw(parent, tag, attrs) {
  const el = document.createElementNS(ns, tag);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  parent.append(el);
}
for (let i = 0; i <= 44; i++) {
  const v = i / 44;
  const points = [];
  for (let j = 0; j <= 160; j++) {
    const a = Math.PI * j / 80;
    const r = (43 + 14 * Math.sin(v * 6.4) + 5 * v) * (1 + 0.115 * Math.cos(12 * a + 12 * v));
    points.push((90 + r * Math.cos(a)).toFixed(2) + ',' + (130 - 105 * v + 0.33 * r * Math.sin(a)).toFixed(2));
  }
  draw($('sculpture'), 'polygon', { points: points.join(' '), fill: '#242428',
    stroke: 'hsl(' + (10 + v * 16) + ',100%,' + (49 + v * 20) + '%)', 'stroke-width': 1.45 });
}

const defaults = {
  watts: [160, 'W'], kwhPrice: [0.95, '$'], wearPerHour: [0.8, '$'], waste: [8, '%', 100],
  labor: [5, '$'], packing: [2, '$'], other: [0, '$'], kits: [1, '', 10000, 1],
  fee: [10, '%', 99.99], target: [30, '%', 1000], discount: [0, '%', 99.99],
  grams: [120, 'g'], kgPrice: [90, '$'], copies: [1, '', 10000, 1],
  hours: [3, 'h', 16665], minutes: [30, 'min', 59]
};
const partKeys = ['grams', 'kgPrice', 'copies', 'hours', 'minutes'];
function field(key, value = defaults[key][0]) {
  const [, unit, max = 1e6, min = 0] = defaults[key];
  const label = document.createElement('label');
  const integer = min === 1 || ['hours', 'minutes'].includes(key);
  const time = ['hours', 'minutes'].includes(key);
  label.innerHTML = '<span ' + (time ? 'class="sr" ' : '') + 'data-t="' + key + '"></span>' +
    '<span class="control"><input required type="number" name="' + key +
    '" inputmode="' + (integer ? 'numeric' : 'decimal') + '" step="' + (integer ? '1' : 'any') +
    '" min="' + min + '" max="' + max + '"><span ' + (unit === '$' ? 'class="unit"' : '') + '>' + unit + '</span></span>';
  label.querySelector('input').value = value;
  return label;
}
for (const [group, fields] of Object.entries({
  machine: ['watts', 'kwhPrice', 'wearPerHour', 'waste'], extras: ['labor', 'packing', 'other', 'kits'],
  selling: ['target', 'fee', 'discount']
})) {
  $(group).append(...fields.map(key => field(key)));
}
function addPart(sample = false) {
  const part = document.createElement('div');
  part.className = 'part';
  part.innerHTML = '<div class="partTitle"><b></b><button data-t="remove"></button></div><div class="grid"></div>';
  const grid = part.lastElementChild;
  grid.append(field('grams', sample ? 120 : 0), field('kgPrice'), field('copies'));
  const duration = document.createElement('div');
  duration.innerHTML = '<span class="label" data-t="duration"></span><div class="time"></div>';
  duration.lastElementChild.append(field('hours', sample ? 3 : 0), field('minutes', sample ? 30 : 0));
  grid.append(duration);
  part.querySelector('button').onclick = () => { part.remove(); translate(); $('add').focus(); };
  $('parts').append(part);
  translate();
  if (!sample) part.querySelector('input').focus();
}
function translate() {
  document.documentElement.lang = locale();
  document.title = 'PrintCost · ' + t('title') + ' | Pimalab';
  $('lang').textContent = en ? 'PT' : 'EN';
  $('lang').setAttribute('aria-label', en ? 'Mudar para português' : 'Switch to English');
  $('currency').setAttribute('aria-label', t('currency'));
  $('currency').title = t('currency');
  document.querySelector('#selling [data-t]').dataset.t = mode === 'margin' ? 'target' : 'targetMarkup';
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  for (const el of document.querySelectorAll('.unit')) el.textContent = $('currency').value;
  for (const [i, el] of [...$('parts').children].entries()) {
    el.firstElementChild.hidden = $('parts').childElementCount === 1;
    el.querySelector('b').textContent = t('part') + ' ' + (i + 1);
  }
  $('add').disabled = $('parts').childElementCount >= 50;
  for (const key of ['margin', 'markup']) $(key).setAttribute('aria-pressed', String(mode === key));
  $('modeNote').textContent = t(mode + 'Note');
  calculate();
}

function read(scope, keys) {
  return Object.fromEntries(keys.map(k => [k, scope.querySelector('[name=' + k + ']').valueAsNumber]));
}
const general = Object.keys(defaults).filter(k => !partKeys.includes(k));
function inputs() {
  const parts = [...$('parts').children].map(el => {
    const { hours, minutes, ...part } = read(el, partKeys);
    return { ...part, minutes: hours * 60 + minutes };
  });
  return { parts, mode, ...read($('inputs'), general) };
}
const colors = ['#f46230', '#379e9a', '#7074c4', '#eab046', '#5b7997', '#b57794', '#93968f'];
function row(id, key, value, color) {
  const line = document.createElement('div');
  line.className = 'row';
  const label = document.createElement('span');
  if (color) {
    const dot = document.createElementNS(ns, 'svg');
    dot.setAttribute('width', 10);
    dot.setAttribute('height', 10);
    draw(dot, 'circle', { cx: 5, cy: 5, r: 5, fill: color });
    label.append(dot);
  }
  label.append(t(key));
  const amount = document.createElement('b');
  amount.textContent = money(value);
  line.append(label, amount);
  $(id).append(line);
}
function calculate() {
  let result;
  try {
    if ($('inputs').querySelector(':invalid')) throw new RangeError('input');
    result = estimate(inputs());
  } catch (e) {
    $('error').textContent = t(({ margin: 'impossible', cost: 'empty', limit: 'limit' })[e.message] || 'invalid');
  }
  $('error').hidden = !!result;
  $('details').hidden = $('csv').disabled = $('print').disabled = !result;
  for (const key of ['price', 'profit', 'cost']) $(key).textContent = result ? money(result[key]) : '—';
  $('jump').textContent = (result ? money(result.price) + ' · ' : '') + t('jump');
  $('metrics').textContent = '';
  if (!result) return;
  const minutes = Math.round(result.hours * 60);
  $('metrics').textContent = result.grams.toLocaleString(locale()) + ' g  ·  ' +
    Math.floor(minutes / 60) + ' h ' + String(minutes % 60).padStart(2, '0') + ' min';
  for (const key of ['rows', 'bar', 'order']) $(key).replaceChildren();
  let offset = 0;
  Object.entries(result.breakdown).forEach(([key, value], i) => {
    if (!value) return;
    row('rows', key, value, colors[i]);
    const width = 100 * value / result.cost;
    draw($('bar'), 'rect', { x: offset + '%', width: width + '%', height: 9, fill: colors[i] });
    offset += width;
  });
  row('order', 'fees', result.fees);
  if (result.sale !== result.price) row('order', 'sale', result.sale);
  row('order', 'order', result.totals.sale);
  if (inputs().kits > 1) row('order', 'orderProfit', result.totals.profit);
}

$('csv').onclick = () => {
  const data = inputs();
  const result = estimate(data);
  const lines = [[t('field'), t('value')], [t('currency'), $('currency').value], [t('mode'), t(mode)]];
  const append = (key, value, prefix = '') => lines.push([prefix + t(key), value]);
  data.parts.forEach((part, i) => {
    for (const [key, value] of Object.entries(part)) append(key, value, t('part') + ' ' + (i + 1) + ' / ');
  });
  for (const key of general) append(key === 'target' && mode === 'markup' ? 'targetMarkup' : key, data[key]);
  for (const [key, value] of Object.entries(result.breakdown)) append(key, value.toFixed(4));
  for (const key of ['cost', 'price', 'sale', 'fees', 'profit']) append(key, result[key].toFixed(2));
  for (const key of ['cost', 'sale', 'profit']) append(({ cost: 'orderCost', sale: 'order', profit: 'orderProfit' })[key], result.totals[key].toFixed(2));
  const csv = lines.map(([key, value]) => key + ';' + (en ? value : String(value).replace('.', ','))).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  link.download = 'printcost.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
$('print').onclick = () => window.print();
$('add').onclick = () => addPart();
$('reset').onclick = () => {
  if (!window.confirm(t('confirm'))) return;
  mode = 'margin';
  $('parts').replaceChildren();
  for (const key of general) document.querySelector('[name=' + key + ']').value = defaults[key][0];
  addPart(true);
};
$('lang').onclick = () => { en = !en; translate(); };
$('currency').onchange = translate;
for (const key of ['margin', 'markup']) $(key).onclick = () => { mode = key; translate(); };
$('inputs').addEventListener('input', calculate);
addPart(true);
