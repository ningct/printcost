# PrintCost · Pimalab

[Open calculator](https://ningct.github.io/printcost/?lang=en) · [Calculadora em português](https://ningct.github.io/printcost/?lang=pt) · [Guia em português](README.pt-BR.md) · [Tests](https://github.com/ningct/printcost/actions/workflows/test.yml)

**What should a 3D print sell for after fees and discounts?** PrintCost uses the weight and time from your slicer to calculate production cost, list price and profit for individual prints, multi-part kits and small batches.

[![PrintCost with a sample 120 g print, a cost breakdown and the suggested price](preview.png)](https://ningct.github.io/printcost/?lang=en)

## Try a quote

1. Enter grams, material price per kilogram and print time for one part. Include supports and purge material in your weight.
2. Set copies per kit and add any other parts. If your slicer gives totals for a whole plate, enter that plate once.
3. Enter average power, local electricity rate, hourly wear and an allowance for failed prints. Add labor, packaging and other expenses per kit.
4. Choose margin or markup. Enter fees and a discount, then print the result or export a semicolon-separated CSV.

The fictional example uses 120 g at 90 per kg, 3.5 hours at 160 W, 0.95 per kWh, 0.80 wear per hour, 8% reserve and 7 in extras. A 10% fee and 30% target margin give **22.26 cost, 37.11 list price and 11.14 estimated profit** per kit.

## Pricing model

- Print cost is material plus electricity plus wear. The waste percentage applies only to these three items. Add labor, packaging and other expenses once per kit to get cost `C`.
- With fee `f`, discount `d` and target `t` expressed as fractions, margin pricing uses `C / ((1 - f - t) × (1 - d))`. Markup pricing uses `C × (1 + t) / ((1 - f) × (1 - d))`.
- The list price rounds **up** to a cent per kit. Profit is the discounted sale less the selling fee and cost. Order totals multiply per-kit results by kit count. Intermediate calculations use floating-point numbers. Displayed lines may differ by a cent.
- BRL, USD, EUR, CAD and GBP change formatting only. Enter all amounts in one currency. Include applicable taxes and overhead in your inputs. The estimate assumes linear production time and a common power profile.

## Run locally

Use Node.js 22 or 24. There are no runtime packages to install.

```sh
git clone https://github.com/ningct/printcost.git
cd printcost
npm test
npm start
```

Open [localhost](http://127.0.0.1:4173/). Any static server can also serve the [docs](docs) directory.

## Use the engine in JavaScript

Import [engine.js](docs/engine.js) as an ES module. Each part requires `grams`, `kgPrice` and `minutes`. Copies and kits default to one. Optional costs and percentages default to zero. Pass 30 for 30%. Invalid values or impossible margins raise a `RangeError`.

```js
import { estimate } from './docs/engine.js';

const quote = estimate({
  parts: [{ grams: 120, kgPrice: 90, minutes: 210, copies: 1 }],
  watts: 160, kwhPrice: 0.95, wearPerHour: 0.8, waste: 8,
  labor: 5, packing: 2, other: 0, mode: 'margin',
  target: 30, fee: 10, discount: 0, kits: 2
});
console.log(quote.price, quote.totals.sale); // 37.11 74.22
```

## Privacy and contributions

The calculator keeps inputs in memory. It has no analytics, account, database or third-party scripts. The hosting provider handles ordinary web requests. Reloading clears edits. Exports contain your inputs, so check them before sharing.

[Contribute](CONTRIBUTING.md) · [Report an issue](https://github.com/ningct/printcost/issues/new/choose) · [Release notes](CHANGELOG.md) · [MIT license](LICENSE)
