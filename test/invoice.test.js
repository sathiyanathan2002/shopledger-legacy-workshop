var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function riceOrder() {
  return {
    id: 2001,
    coupon: 'SAVE10',
    items: [{ id: 1, name: 'Rice', sku: 'RICE-001', hsn: '1006', price: 2000, qty: 1 }],
    subtotal: 2000,
    discount: 150,
    tax: 92.5,
    total: 1942.5
  };
}

test('invoice uses the HSN 1006 GST slab', function () {
  var figures = invoice.computeInvoiceFigures(riceOrder());

  assert.equal(figures.rows[0].gstPercent, 5);
  assert.equal(figures.tax, 92.5);
  assert.equal(figures.rows[0].lineTax, 92.5);
});

test('invoice applies SAVE10 to subtotal, respects its cap, and taxes the discounted amount', function () {
  var figures = invoice.computeInvoiceFigures(riceOrder());

  assert.equal(figures.discount, 150);
  assert.equal(figures.tax, 92.5);
  assert.equal(figures.total, 1942.5);
});

test('invoice total and GST match the amount billed by order pricing', function () {
  var order = riceOrder();
  var expected = pricing.computeTotals(order.items, order.coupon);
  var figures = invoice.computeInvoiceFigures(order);

  assert.equal(figures.subtotal, expected.subtotal);
  assert.equal(figures.discount, expected.discount);
  assert.equal(figures.tax, expected.tax);
  assert.equal(figures.cgst, expected.cgst);
  assert.equal(figures.sgst, expected.sgst);
  assert.equal(figures.total, expected.total);
  assert.equal(figures.rows[0].gstPercent, expected.lines[0].gstPercent);
  assert.equal(figures.rows[0].lineTax, expected.lines[0].tax);
});
