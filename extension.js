const vscode = require('vscode');
const { expand } = require('./src/blocks');

// Заменяет текущую строку на готовый код и ставит курсор внутрь
async function generateBlock() {
    let editor = vscode.window.activeTextEditor;
    if (!editor) {
        return;
    }

    let lineNumber = editor.selection.active.line;
    let line = editor.document.lineAt(lineNumber);

    let tab = '\t';
    if (editor.options.insertSpaces) {
        tab = ' '.repeat(Number(editor.options.tabSize));
    }

    let result;
    try {
        result = expand(line.text, tab);
    } catch (err) {
        vscode.window.showErrorMessage('CppBlockGen: ' + err.message);
        return;
    }

    await editor.edit(function (edit) {
        edit.replace(line.range, result.lines.join('\n'));
    });

    let cursorLine = lineNumber + result.cursorLine;
    let pos = new vscode.Position(cursorLine, result.lines[result.cursorLine].length);
    editor.selection = new vscode.Selection(pos, pos);
}

// Вызывается VS Code при запуске плагина: регистрирует команду
function activate(context) {
    let command = vscode.commands.registerCommand('cppBlockGen.generate', generateBlock);
    context.subscriptions.push(command);
}

// Вызывается VS Code при выключении плагина
function deactivate() { }

module.exports = { activate, deactivate };
