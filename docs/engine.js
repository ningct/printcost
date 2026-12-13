/** Currency-agnostic. Each part describes one print, repeated copies times per kit. */
function number(value, key, max = 1e6, min = 0, integer = false) {
  if (!Number.isFinite(value) || value < min || value > max ||
      (integer && !Number.isInteger(value))) throw new RangeError(key);
  return value;
}

export function estimate({
  parts, watts = 0, kwhPrice = 0, wearPerHour = 0, waste = 0,
  labor = 0, packing = 0, other = 0, fee = 0, discount = 0,
  mode = 'margin', target = 0, kits = 1
} = {}) {
  if (!Array.isArray(parts) || !parts.length || parts.length > 50) throw new RangeError('parts');
  number(kits, 'kits', 10000, 1, true);
  number(watts, 'watts');
  number(kwhPrice, 'kwhPrice');
  number(wearPerHour, 'wearPerHour');
  number(waste, 'waste', 100);
  number(labor, 'labor');
  number(packing, 'packing');
  number(other, 'other');
  number(fee, 'fee', 99.99);
  number(discount, 'discount', 99.99);
  number(target, 'target', 1000);
  if (!['margin', 'markup'].includes(mode)) throw new RangeError('mode');
  if (mode === 'margin' && fee + target >= 100) throw new RangeError('margin');

  let grams = 0, hours = 0, filament = 0;
  for (const part of parts) {
    if (!part || typeof part !== 'object') throw new RangeError('parts');
    const copies = number(part.copies ?? 1, 'copies', 10000, 1, true);
    grams += number(part.grams, 'grams') * copies;
    hours += number(part.minutes, 'minutes') * copies / 60;
    filament += part.grams * number(part.kgPrice, 'kgPrice') * copies / 1000;
  }
  const energy = hours * watts * kwhPrice / 1000;
  const wear = hours * wearPerHour;
  const reserve = (filament + energy + wear) * waste / 100;
  const breakdown = { filament, energy, wear, reserve, labor, packing, other };
  const cost = Object.values(breakdown).reduce((a, b) => a + b, 0);
  if (cost <= 0) throw new RangeError('cost');
  const netFactor = (100 - fee - (mode === 'margin' ? target : 0)) / 100;
  const required = cost * (mode === 'markup' ? 1 + target / 100 : 1) /
    (netFactor * ((100 - discount) / 100));
  if (!Number.isSafeInteger(Math.ceil(required * 100) * kits)) throw new RangeError('limit');
  // Round the list price up once, allowing for binary noise at an exact cent.
  const cents = required * 100;
  const price = Math.max(1, Math.ceil(cents - Math.min(1e-7, cents * Number.EPSILON * 4))) / 100;
  const sale = price * (100 - discount) / 100;
  const fees = sale * fee / 100;
  const profit = sale - fees - cost;
  const totals = { cost: cost * kits, price: price * kits, sale: sale * kits,
    profit: profit * kits, hours: hours * kits, grams: grams * kits };
  return { hours, grams, breakdown, cost, price, sale, fees, profit, totals };
}
