import test from 'node:test';
import assert from 'node:assert/strict';
import Labelkeep from './labelkeep.js';

const samples = {
  size: [
    '72.7 × 60.6 cm',
    '10 x 20 x 8 mm',
    '30 × 40 ㎝',
    '12X8㎜',
    '1.5×2 m',
    '42.0\u00a0×\u202f59.4\u2009cm',
  ],
  price: [
    'KRW 3,200,000',
    '₩2,000,000',
    '1억 2,000만 원',
    '3,200,000원',
    '850만 원',
    '1조 2억 3만 4원',
    '2.5억 원',
    'krw 1000',
    '₩ 100원',
    '0원',
  ],
  edition: ['Ed. 3/12', '판화 3/12', '에디션 05 / 20', 'Edition 2/50', 'ED.1/4'],
};

for (const [type, values] of Object.entries(samples)) {
  test(`keeps each ${type} intact, including its original spaces`, () => {
    for (const value of values) {
      assert.deepEqual(Labelkeep.split(value), [{ type, value }], value);
      assert.equal(Labelkeep.html(value), `<span class="lk-${type}">${value}</span>`);
    }
  });
}

test('preserves surrounding copy, punctuation, repeated units and hard breaks', () => {
  const label = '🎨 여백, 2026\r\n종이에 잉크 20×30cm · Ed. 3/12 (850만 원)\n20×30cm';
  const parts = Labelkeep.split(label);
  assert.deepEqual(parts, [
    { type: 'text', value: '🎨 여백, 2026\r\n종이에 잉크 ' },
    { type: 'size', value: '20×30cm' },
    { type: 'text', value: ' · ' },
    { type: 'edition', value: 'Ed. 3/12' },
    { type: 'text', value: ' (' },
    { type: 'price', value: '850만 원' },
    { type: 'text', value: ')\n' },
    { type: 'size', value: '20×30cm' },
  ]);
  assert.equal(parts.map((p) => p.value).join(''), label);
});

test('leaves dates, bare fractions, identifiers and incomplete units alone', () => {
  for (const value of [
    '2026-03-12',
    '3/12',
    '2026/3/12',
    '판화 2026/03/12',
    'Ed. 03/12/2026',
    'red. 3/12',
    'Ed. 0/20',
    'Ed. 1/0',
    'A12×30cm',
    '10 × 20',
    '12 × 30 cm²',
    '12 × 30 cmh',
    '가격 미정',
    '1,00원',
    'KRW 3,20',
    '₩1,000.50',
    'x123원',
    '30 ×\n40 cm',
    'Ed.\r\n2/20',
    '1,000\u2028원',
    '₩\n200',
  ])
    assert.deepEqual(Labelkeep.split(value), [{ type: 'text', value }], value);
});

test('escapes all markup, even when the input contains a recognised unit', () => {
  assert.equal(
    Labelkeep.html(`<a title="a&b">'Ed. 3/12'</a>`),
    '&lt;a title=&quot;a&amp;b&quot;&gt;&#39;<span class="lk-edition">Ed. 3/12</span>&#39;&lt;/a&gt;',
  );
  assert.equal(Labelkeep.html('&lt;'), '&amp;lt;');
});

test('accepts only strings and handles an empty caption', () => {
  assert.deepEqual(Labelkeep.split(''), []);
  assert.equal(Labelkeep.html(''), '');
  for (const value of [null, undefined, 7, {}, []]) {
    assert.throws(() => Labelkeep.split(value), TypeError);
    assert.throws(() => Labelkeep.html(value), TypeError);
  }
});

test('does not extract a valid-looking tail from long malformed input', () => {
  for (const value of [
    '9'.repeat(200_000) + '원',
    '1,000'.repeat(25_000) + '0원',
    '20 ×' + ' '.repeat(100_000) + '?',
  ])
    assert.deepEqual(Labelkeep.split(value), [{ type: 'text', value }]);
});
