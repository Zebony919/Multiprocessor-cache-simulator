import { type Line, type errorLine } from '../logic/programParser.ts';

function scrollWithin(container: HTMLElement, target: HTMLElement): void {
    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const visibleTop = containerRect.top + container.clientTop;
    const visibleBottom = visibleTop + container.clientHeight;

    if (targetRect.top < visibleTop) {
        container.scrollTop -= visibleTop - targetRect.top;
    } else if (targetRect.bottom > visibleBottom) {
        container.scrollTop += targetRect.bottom - visibleBottom;
    }
}

function formatAddress(address: number): string {
    if (address < 0x0010) return `0x000${address.toString(16).toUpperCase()}`;
    if (address < 0x0100) return `0x00${address.toString(16).toUpperCase()}`;
    if (address < 0x1000) return `0x0${address.toString(16).toUpperCase()}`;
    return `0x${address.toString(16).toUpperCase()}`;
}

export class ProgramEditor {
    readonly editor: HTMLTextAreaElement;

    private editorContainer: HTMLDivElement;
    private lineNumberGutter: HTMLDivElement;
    private errorInformation: HTMLDivElement;

    constructor(private host: HTMLElement) {
        this.editor = document.createElement('textarea');
        this.editor.classList.add('editor');
        this.editor.spellcheck = false;
        this.editor.wrap = 'off';

        this.editorContainer = document.createElement('div');
        this.editorContainer.classList.add('editor-container');

        this.lineNumberGutter = document.createElement('div');
        this.lineNumberGutter.classList.add('line-number-gutter');
        this.lineNumberGutter.setAttribute('aria-hidden', 'true');

        this.editorContainer.append(this.lineNumberGutter, this.editor);
        this.editor.addEventListener('input', () => this.updateLineNumberGutter());

        this.errorInformation = document.createElement('div');
        this.errorInformation.id = 'errorInformation';
    }

    open(program: Line[]): void {
        this.editor.value = program.map((line) => {
            const op = line.instruction;
            return op.type === 'R'
                ? `R ${op.cacheId} ${formatAddress(op.address)}`
                : `W ${op.cacheId} ${formatAddress(op.address)} ${op.value}`;
        }).join('\n');

        const editorHeader = document.createElement('div');
        editorHeader.classList.add('editor-header');

        const editorTitle = document.createElement('h2');
        editorTitle.textContent = 'Add, Remove, or Edit any instruction in the form of either:';
        editorTitle.classList.add('editor-title');

        const editorFormat = document.createElement('div');
        editorFormat.classList.add('editor-format');

        const readFormat = document.createElement('h2');
        readFormat.textContent = 'R <cacheId> <address>';
        const writeFormat = document.createElement('h2');
        writeFormat.textContent = 'W <cacheId> <address> <value>';
        editorFormat.append(readFormat, writeFormat);

        editorHeader.append(editorTitle, editorFormat);
        this.errorInformation.replaceChildren();
        this.host.replaceChildren(editorHeader, this.editorContainer, this.errorInformation);
        this.updateLineNumberGutter();
    }

    close(): void {
        this.host.replaceChildren();
    }

    showErrors(errors: errorLine[], program: Line[]): void {
        this.errorInformation.replaceChildren();
        this.errorInformation.style.marginTop = '20px';
        this.errorInformation.style.color = 'red';

        const errorTitle = document.createElement('h2');
        errorTitle.classList.add('invalid-line-title');
        errorTitle.textContent = 'Invalid Lines:';
        this.errorInformation.append(errorTitle);

        const invalidLineNumbers = program.flatMap((line, index) =>
            line.valid ? [] : [line.lineNumber ?? index + 1]
        );

        let firstInvalidLine: HTMLElement | null = null;

        for (let i = 0; i < invalidLineNumbers.length; i++) {
            const invalidLine = document.createElement('div');
            invalidLine.classList.add('invalid-line');
            firstInvalidLine ??= invalidLine;

            const lineIndex = document.createElement('p');
            lineIndex.textContent = `Line ${invalidLineNumbers[i]}`;

            const lineErrors = document.createElement('div');
            lineErrors.classList.add('invalid-line-errors');

            for (const [errorIndex, error] of (errors[i]?.errors ?? []).entries()) {
                const lineError = document.createElement('p');
                lineError.textContent = `${errorIndex + 1}. ${error}`;
                lineErrors.append(lineError);
            }

            invalidLine.append(lineIndex, lineErrors);
            this.errorInformation.append(invalidLine);
        }

        if (firstInvalidLine) scrollWithin(this.host, firstInvalidLine);
    }

    private updateLineNumberGutter(): void {
        const lineCount = Math.max(1, this.editor.value.split(/\r?\n/).length);
        this.lineNumberGutter.replaceChildren(...Array.from({ length: lineCount }, (_, index) => {
            const lineNumber = document.createElement('div');
            lineNumber.textContent = String(index + 1);
            return lineNumber;
        }));
        this.editor.style.height = 'auto';
        this.editor.style.height = `${Math.max(this.editor.scrollHeight, 30)}px`;
    }
}
