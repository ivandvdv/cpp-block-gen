const test = require('node:test');
const assert = require('node:assert');
const { expand } = require('../src/blocks');

const TAB = '    ';

test('for', function () {
    let r = expand('for i 0 n', TAB);
    assert.deepStrictEqual(r.lines, ['for (int i = 0; i < n; i++) {', '    ', '}']);
    assert.strictEqual(r.cursorLine, 1);
});

test('for вниз', function () {
    assert.strictEqual(expand('for i 10 0', TAB).lines[0], 'for (int i = 10; i >= 0; i--) {');
});

test('while, if, do', function () {
    assert.strictEqual(expand('while l < r', TAB).lines[0], 'while (l < r) {');
    assert.strictEqual(expand('if a[i] > 0', TAB).lines[0], 'if (a[i] > 0) {');
    assert.deepStrictEqual(expand('do x > 0', TAB).lines, ['do {', '    ', '} while (x > 0);']);
});

test('вложенность и отступ строки', function () {
    let r = expand('  for i 0 n | for j 0 m | if a[i][j] > 0', TAB);
    assert.deepStrictEqual(r.lines, [
        '  for (int i = 0; i < n; i++) {',
        '      for (int j = 0; j < m; j++) {',
        '          if (a[i][j] > 0) {',
        '              ',
        '          }',
        '      }',
        '  }'
    ]);
    assert.strictEqual(r.cursorLine, 3);
});

test('ошибки', function () {
    assert.throws(function () { expand('foo x', TAB); }, /неизвестная команда/);
    assert.throws(function () { expand('for i 0', TAB); }, /3 аргумента/);
    assert.throws(function () { expand('for 1x 0 n', TAB); }, /имя переменной/);
    assert.throws(function () { expand('if', TAB); }, /нет условия/);
    assert.throws(function () { expand('   ', TAB); }, /пустая/);
});
