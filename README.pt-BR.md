# PrintCost · Pimalab

[Abrir calculadora](https://ningct.github.io/printcost/?lang=pt) · [English](README.md) · [Testes](https://github.com/ningct/printcost/actions/workflows/test.yml)

Calcule quanto custa imprimir uma peça em 3D e por quanto vendê-la para cobrir taxas e descontos. O PrintCost também calcula kits com peças diferentes e pedidos com várias unidades.

[![Exemplo fictício com uma peça de 120 g](preview.png)](https://ningct.github.io/printcost/?lang=pt)

## Como usar

1. Copie do fatiador o peso em gramas e o tempo de uma peça. Inclua suportes e purga. Informe o preço por quilo do filamento.
2. Defina quantas cópias entram em cada kit. Adicione outras peças se precisar. Se usar o peso e o tempo da mesa inteira, conte essa mesa uma única vez.
3. Preencha potência média, tarifa de energia, desgaste por hora e reserva para perdas. A reserva incide sobre filamento, energia e desgaste. A mão de obra, a embalagem e os demais custos entram uma vez por kit.
4. Escolha a margem ou o acréscimo. Informe a taxa de venda e o desconto. O resultado pode ser impresso ou baixado em CSV com colunas separadas por ponto e vírgula.

No exemplo fictício, uma peça de 120 g usa filamento de R$ 90/kg e leva 3h30 a 160 W. Com energia a R$ 0,95/kWh, desgaste de R$ 0,80/h, reserva de 8% e R$ 7 em extras, o custo fica em R$ 22,26. Para ter margem de 30% após uma taxa de venda de 10%, o preço sugerido é **R$ 37,11**, com lucro estimado de **R$ 11,14**.

## Entenda as contas

Considere o custo total de um kit `C`, a taxa de venda `f`, o desconto `d` e a meta `t`. Nas fórmulas, use 0,30 para 30%.

- **Margem** mede o lucro sobre o valor pago pelo comprador. O preço de tabela é `C / ((1 - f - t) × (1 - d))`.
- **Acréscimo** mede o lucro sobre o custo de produção. O preço é `C × (1 + t) / ((1 - f) × (1 - d))`.
- O preço de tabela sobe até o próximo centavo quando necessário. A taxa incide sobre a venda com desconto. Os totais multiplicam os valores de um kit pelo número de kits. O arredondamento das linhas exibidas pode gerar diferenças de centavos.
- A moeda muda a formatação. Use uma só moeda em todos os campos. Considere impostos e demais despesas nos valores informados. A estimativa usa a mesma potência média e tempo proporcional ao número de cópias.

## Rodar no computador

Com Node.js 22 ou 24, execute os comandos abaixo. O projeto dispensa instalação de bibliotecas.

```sh
git clone https://github.com/ningct/printcost.git
cd printcost
npm test
npm start
```

Abra [a calculadora local](http://127.0.0.1:4173/?lang=pt). O módulo [engine.js](docs/engine.js) também funciona separadamente. Veja o [exemplo de integração em JavaScript](README.md#use-the-engine-in-javascript).

## Privacidade

O cálculo acontece na memória do navegador. A página não envia os valores, não usa ferramentas de análise e dispensa cadastro. A hospedagem recebe as requisições normais da página. Recarregar apaga as alterações. O CSV contém os valores informados. Revise o arquivo antes de compartilhá-lo.

[Como contribuir](CONTRIBUTING.md) · [Relatar problema](https://github.com/ningct/printcost/issues/new/choose) · [Versões](CHANGELOG.md) · [Licença MIT](LICENSE)
