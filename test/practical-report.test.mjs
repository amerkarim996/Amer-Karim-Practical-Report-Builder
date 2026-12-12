import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import R from '../lib.js';

const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const libSource = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');

function close(actual, expected, tolerance, what) {
  assert.ok(Math.abs(actual - expected) <= Math.abs(expected) * tolerance,
    `${what}: expected about ${expected}, got ${actual}`);
}

test('every experiment is written out in full', () => {
  const list = R.list();
  assert.equal(list.length, 5);
  for (const item of list) {
    const e = R.find(item.id);
    assert.ok(e.title.length > 5, `${item.id} has no title`);
    assert.ok(e.aim.length > 10, `${item.id} has no aim`);
    assert.ok(e.apparatus.length >= 5, `${item.id} lists too few apparatus`);
    assert.ok(e.method.length >= 4, `${item.id} lists too few steps`);
    assert.ok(e.precautions.length >= 3, `${item.id} lists too few precautions`);
    assert.ok(e.columns.length >= 2, `${item.id} has no table columns`);
    assert.ok(e.graph.slope.length > 3, `${item.id} does not say what the slope means`);
    for (const a of e.apparatus) assert.ok(a.trim().length > 2);
    for (const m of e.method) assert.ok(m.trim().length > 10);
  }
});

test('Ohm law: the resistance is the slope of voltage against current', () => {
  const rep = R.report('ohm', [[0.2, 1.0], [0.4, 2.0], [0.6, 3.0], [0.8, 4.0], [1.0, 5.0]]);
  close(rep.resultValue, 5, 1e-9, 'five ohms');
  assert.equal(rep.unit, 'Ω');
  assert.match(rep.working, /5\.0000/);
  assert.equal(rep.readings.length, 5);
  const other = R.report('ohm', [[0.1, 0.47], [0.2, 0.94], [0.3, 1.41]]);
  close(other.resultValue, 4.7, 1e-6, 'a resistor of 4.7 ohms');
});

test('Newton second law: the mass is the slope and the friction the intercept', () => {
  const rep = R.report('newton', [[1.0, 1.1], [2.0, 2.1], [3.0, 3.1], [4.0, 4.1]]);
  close(rep.resultValue, 1, 1e-9, 'one kilogram');
  assert.match(rep.working, /0\.1000/);
  assert.equal(rep.unit, 'kg');
  assert.throws(() => R.report('newton', [[1.0, 5.0], [2.0, 4.0]]), /الميل سالب/);
});

test('specific heat by the mixture method', () => {
  const rep = R.report('specific-heat', [[0.2, 0.1, 20, 100, 28]]);
  close(rep.resultValue, 930.222, 1e-3, 'the specific heat');
  assert.equal(rep.unit, 'J/(kg K)');
  assert.match(rep.working, /6697\.6/, 'the heat the water gained is shown');
  // I first wrote this second case expecting a value near aluminium's 900 and the arithmetic gave 1251;
  // the numbers were mine and the formula was right, so the case now uses a set whose answer I checked by hand
  const second = R.report('specific-heat', [[0.1, 0.05, 25, 100, 40]]);
  close(second.resultValue, 2093, 1e-3, 'a second mixture worked through by hand');
});

test('refractive index from the depths, with the line drawn the other way round', () => {
  const rep = R.report('refractive', [[10, 7.5], [12, 9.0], [14, 10.5]]);
  close(rep.resultValue, 1.33333, 1e-4, 'water');
  assert.deepEqual(rep.readings[0], [10, 7.5], 'the table keeps the readings as the student wrote them');
  assert.equal(rep.unit, '');
  assert.throws(() => R.report('refractive', [[10, 12], [14, 17]]), /أكبر من واحد/);
  const dense = R.report('density', [[10, 27], [20, 54], [30, 81]]);
  close(dense.resultValue, 2.7, 1e-9, 'aluminium');
  assert.equal(dense.unit, 'g/cm^3');
});

test('the report comes out as a whole document', () => {
  const rep = R.report('ohm', [[0.2, 1.0], [0.4, 2.0]]);
  assert.equal(rep.id, 'ohm');
  assert.ok(rep.apparatus.length >= 5);
  assert.ok(rep.method.length >= 4);
  assert.ok(rep.precautions.length >= 3);
  assert.deepEqual(rep.columns, ['شدة التيار (A)', 'فرق الجهد (V)']);
  assert.equal(rep.graph.x, 'شدة التيار (A)');
  assert.match(rep.graph.slope, /المقاومة/);
  assert.equal(rep.resultLabel, 'المقاومة');
  assert.ok(rep.working.length > 10);
});

test('what the builder refuses instead of guessing', () => {
  assert.throws(() => R.find(''), /اختر تجربة/);
  assert.throws(() => R.find('لا توجد'), /تجربة غير معروفة/);
  assert.throws(() => R.report('ohm', [[1, 2]]), /قراءتين/);
  assert.throws(() => R.report('ohm', [[1, 2], [1, 3]]), /متساوية/);
  assert.throws(() => R.report('ohm', [['abc', 2], [3, 4]]), /لازم يكون رقم/);
  assert.throws(() => R.report('specific-heat', [[0.2, 0.1, 20, 100]]), /خمس قيم/);
  assert.throws(() => R.report('specific-heat', [[0.2, 0.1, 20, 26, 28]]), /أعلى من حرارة الخليط/);
  assert.throws(() => R.report('specific-heat', [[0.2, 0.1, 30, 100, 28]]), /أعلى من حرارة الماء/);
  assert.throws(() => R.report('density', [[10, 40], [20, 10]]), /الميل سالب/);
  assert.throws(() => R.fit([]), /قراءتين/);
});

test('the library on its own with no module around it, and the page wired to it', () => {
  const sandbox = {};
  vm.runInNewContext(libSource, sandbox);
  assert.ok(sandbox.PracticalReport, 'the global was not defined in a bare context');
  const bare = sandbox.PracticalReport;
  assert.equal(bare.list().length, R.list().length);
  close(bare.report('ohm', [[0.2, 1.0], [0.4, 2.0]]).resultValue, 5, 1e-9, 'the same answer either way');

  assert.match(page, /src="lib\.js"/);
  assert.match(page, /Amer Karim/);
  assert.match(page, /window\.PracticalReport/);
  assert.match(page, /class="ltr"/);
  assert.match(page, /unicode-bidi/);
  assert.match(page, /dir="rtl"/);
  assert.match(page, /@media print/);
  const used = new Set();
  for (const m of page.matchAll(/\bR\.([A-Za-z]+)\(/g)) used.add(m[1]);
  assert.ok(used.size >= 3, 'the page barely calls the library');
  for (const name of used) {
    assert.equal(typeof R[name], 'function', `the page calls R.${name} and the library has no such function`);
  }
  for (const id of ['exp', 'reads', 'report', 'btnBuild']) {
    assert.match(page, new RegExp('id="' + id + '"'), `the page has no ${id} element`);
  }
  // a value and its unit always sit inside the same left-to-right span
  // the readings are printed inside a loop, so the check is on the shapes the page actually uses:
  // a plain value, and the result line where the unit has to travel with its number
  const cells = [...page.matchAll(/ltr\([^;\n]*\)/g)].map((m) => m[0]);
  assert.ok(cells.length >= 3, 'the page prints too few values');
  for (const cell of cells) {
    assert.doesNotMatch(cell, /ltr\(f\([^)]*\)\)\s*\+ '/, `a unit sits outside its span: ${cell}`);
  }
  assert.match(page, /ltr\(f\(rep\.resultValue, 4\) \+ \(rep\.unit \? ' ' \+ rep\.unit : ''\)\)/,
    'the result and its unit must share one span');
});