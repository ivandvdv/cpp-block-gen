// Проверяет, что строка подходит как имя переменной
function isName(name) {
    return /^[A-Za-z_][A-Za-z0-9_]*$/.test(name);
}

// Проверяет, что строка - целое число
function isNumber(s) {
    return s !== '' && Number.isInteger(Number(s));
}

// for i 0 n -> for (int i = 0; i < n; i++) {
function makeFor(args) {
    let name = args[0];
    let start = args[1];
    let end = args[2];

    if (!isName(name)) {
        throw new Error('"' + name + '" - неправильное имя переменной');
    }

    if (isNumber(start) && isNumber(end) && Number(start) > Number(end)) {
        let open = 'for (int ' + name + ' = ' + start + '; ' + name + ' >= ' + end + '; ' + name + '--) {';
        return { open: open, close: '}' };
    }

    let open = 'for (int ' + name + ' = ' + start + '; ' + name + ' < ' + end + '; ' + name + '++) {';
    return { open: open, close: '}' };
}

// while x > 0 -> while (x > 0) {
function makeWhile(cond) {
    return { open: 'while (' + cond + ') {', close: '}' };
}

// if x > 0 -> if (x > 0) {
function makeIf(cond) {
    return { open: 'if (' + cond + ') {', close: '}' };
}

// do x > 0 -> do { } while (x > 0);
function makeDo(cond) {
    return { open: 'do {', close: '} while (' + cond + ');' };
}

// Словарь команд: имя -> число аргументов (-1 = условие) и функция
const COMMANDS = new Map();
COMMANDS.set('for', { args: 3, make: makeFor });
COMMANDS.set('while', { args: -1, make: makeWhile });
COMMANDS.set('if', { args: -1, make: makeIf });
COMMANDS.set('do', { args: -1, make: makeDo });

// Превращает одну команду в блок {open, close}
function parseCommand(text) {
    let words = text.trim().split(' ').filter(function (w) { return w !== ''; });
    let name = words[0];
    let args = words.slice(1);
    let command = COMMANDS.get(name);

    if (command === undefined) {
        throw new Error('неизвестная команда "' + name + '"');
    }

    if (command.args === -1) {
        if (args.length === 0) {
            throw new Error('у "' + name + '" нет условия');
        }
        return command.make(args.join(' '));
    }

    if (args.length !== command.args) {
        throw new Error('у "' + name + '" должно быть ' + command.args + ' аргумента');
    }
    return command.make(args);
}

// Превращает строку редактора в строки кода (стек закрывает блоки)
function expand(line, tab) {
    let text = line.trim();
    let indent = line.slice(0, line.length - line.trimStart().length);

    if (text === '') {
        throw new Error('строка пустая');
    }

    let lines = [];
    let stack = [];

    let parts = text.split(' | ');
    for (let i = 0; i < parts.length; i++) {
        let block = parseCommand(parts[i]);
        lines.push(indent + tab.repeat(stack.length) + block.open);
        stack.push(block);
    }

    lines.push(indent + tab.repeat(stack.length));
    let cursorLine = lines.length - 1;

    while (stack.length > 0) {
        let block = stack.pop();
        lines.push(indent + tab.repeat(stack.length) + block.close);
    }

    return { lines: lines, cursorLine: cursorLine };
}

module.exports = { expand, parseCommand, COMMANDS };
