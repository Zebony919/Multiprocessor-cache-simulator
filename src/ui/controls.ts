import { memory, systems, program, showPage, updateProgram } from '../main.ts';
import { hexAddress, render, setCacheActionsDisabled } from './renders.ts';
import { type Line, type errorLine, parseProgram } from '../logic/programEditor.ts';
import { renderInformation } from './informationRender.ts';
import { renderTutorial } from './tutorialRender.ts';
import { renderGames } from './gamesRender.ts';

export function resetSimulator() {
    memory.clearMemory();

    // Hardcoded for now 
    systems.forEach((system) => {
        system.writeToMemory(0x0000, 12);
        system.writeToMemory(0x0001, 24);
        system.writeToMemory(0x0002, 17);
        system.writeToMemory(0x0003, 36);
    
        system.writeToMemory(0x0004, 14);
        system.writeToMemory(0x0008, 20);

        system.clearEventList();
        system.clearCaches();
        system.load(program.map((line) => line.instruction));
    });

    render(null);
}

export function enableButtons(): void {
    setCacheActionsDisabled(false);

    const stepButton = document.getElementById('step') as HTMLButtonElement;
    stepButton.classList.remove('disable');
    stepButton!.disabled = false;

    const previousButton = document.getElementById('previous') as HTMLButtonElement;
    previousButton.classList.remove('disable');
    previousButton!.disabled = false;

    const resetButton = document.getElementById('reset') as HTMLButtonElement;
    resetButton.classList.remove('disable');
    resetButton!.disabled = false;

    const msiButton = document.querySelector<HTMLButtonElement>('#msi, #msiActive');
    msiButton!.classList.remove('disable');
    msiButton!.disabled = false;

    const mesiButton = document.querySelector<HTMLButtonElement>('#mesi, #mesiActive');
    mesiButton!.classList.remove('disable');
    mesiButton!.disabled = false;

    const mosiButton = document.querySelector<HTMLButtonElement>('#mosi, #mosiActive');
    mosiButton!.classList.remove('disable');
    mosiButton!.disabled = false;

    const moesiButton = document.querySelector<HTMLButtonElement>('#moesi, #moesiActive');
    moesiButton!.classList.remove('disable');
    moesiButton!.disabled = false;

    const addNewCacheButton = document.querySelector<HTMLButtonElement>('#addCache');
    addNewCacheButton!.classList.remove('disable');
    addNewCacheButton!.disabled = false;
};

function disableButtons(): void {
    setCacheActionsDisabled(true);

    const stepButton = document.getElementById('step') as HTMLButtonElement;
    stepButton.classList.add('disable');
    stepButton!.disabled = true;

    const previousButton = document.getElementById('previous') as HTMLButtonElement;
    previousButton.classList.add('disable');
    previousButton!.disabled = true;

    const resetButton = document.getElementById('reset') as HTMLButtonElement;
    resetButton.classList.add('disable');
    resetButton!.disabled = true;

    const msiButton = document.querySelector<HTMLButtonElement>('#msi, #msiActive');
    msiButton!.classList.add('disable');
    msiButton!.disabled = true;

    const mesiButton = document.querySelector<HTMLButtonElement>('#mesi, #mesiActive');
    mesiButton!.classList.add('disable');
    mesiButton!.disabled = true;

    const mosiButton = document.querySelector<HTMLButtonElement>('#mosi, #mosiActive');
    mosiButton!.classList.add('disable');
    mosiButton!.disabled = true;

    const moesiButton = document.querySelector<HTMLButtonElement>('#moesi, #moesiActive');
    moesiButton!.classList.add('disable');
    moesiButton!.disabled = true;

    const addNewCacheButton = document.querySelector<HTMLButtonElement>('#addCache');
    addNewCacheButton!.classList.add('disable');
    addNewCacheButton!.disabled = true;
};

const homeNavButton = document.getElementById("home-render");
homeNavButton!.addEventListener('click', () => {
    showPage('home');
    render(null);
})

const informationNavButton = document.getElementById("information-render");
informationNavButton!.addEventListener('click', () => {
    showPage('information');
    renderInformation();
})

const tutorialNavButton = document.getElementById("tutorial-render");
tutorialNavButton!.addEventListener('click', () => {
    showPage('tutorial');
    renderTutorial();
})

const gamesNavButton = document.getElementById("games-render");
gamesNavButton!.addEventListener('click', () => {
    showPage('games');
    renderGames();
})

const stepButton = document.getElementById("step");
stepButton!.addEventListener('click', () => {
    // Move Cache through one step in the program
    systems.forEach((system) => {
        const curStep = system.step();

        if (curStep != null) {
            system.addEventList(curStep.events);
            render(curStep);
        }
    });
});

const resetButton = document.getElementById("reset");
resetButton!.addEventListener('click', () => {
    resetSimulator();
});

const previousButton = document.getElementById("previous");
previousButton!.addEventListener('click', () => {
    // move back one step in the program by resetting and running n - 1 steps
    const stepsToReplay = Math.max(0, systems[0].pc - 1);

    resetSimulator();

    for (let i = 0; i < stepsToReplay; i++) {
        systems.forEach((system) => {
            const curStep = system.step();
            if (curStep) system.addEventList(curStep.events);
        });
    }

    render(null);
})

const msiButton = document.getElementById("msiActive");
msiButton!.addEventListener('click', () => {
    msiButton!.id = 'msiActive';
    mesiButton!.id = 'mesi';
    mosiButton!.id = 'mosi';
    moesiButton!.id = 'moesi';

    systems[0].changeProtocol('MSI');
    resetSimulator();
});

const mesiButton = document.getElementById("mesi");
mesiButton!.addEventListener('click', () => {
    msiButton!.id = 'msi';
    mesiButton!.id = 'mesiActive';
    mosiButton!.id = 'mosi';
    moesiButton!.id = 'moesi';

    systems[0].changeProtocol('MESI');
    resetSimulator();
});

const mosiButton = document.getElementById("mosi");
mosiButton!.addEventListener('click', () => {
    msiButton!.id = 'msi';
    mesiButton!.id = 'mesi';
    mosiButton!.id = 'mosiActive';
    moesiButton!.id = 'moesi';

    systems[0].changeProtocol('MOSI');
    resetSimulator();
});

const moesiButton = document.getElementById("moesi");
moesiButton!.addEventListener('click', () => {
    msiButton!.id = 'msi';
    mesiButton!.id = 'mesi';
    mosiButton!.id = 'mosi';
    moesiButton!.id = 'moesiActive';

    systems[0].changeProtocol('MOESI');
    resetSimulator();
});

const programStack = document.getElementById("instructions");
const customizeProgram = document.getElementById("customizeProgram-button");
let isEditingProgram = false;

const editor = document.createElement('textarea');
editor.classList.add('editor');
editor.spellcheck = false;
editor.wrap = 'off';

const editorContainer = document.createElement('div');
editorContainer.classList.add('editor-container');

const lineNumberGutter = document.createElement('div');
lineNumberGutter.classList.add('line-number-gutter');
lineNumberGutter.setAttribute('aria-hidden', 'true');

function updateLineNumberGutter(): void {
    const lineCount = Math.max(1, editor.value.split(/\r?\n/).length);
    lineNumberGutter.replaceChildren(...Array.from({ length: lineCount }, (_, index) => {
        const lineNumber = document.createElement('div');
        lineNumber.textContent = String(index + 1);
        return lineNumber;
    }));
    editor.style.height = 'auto';
    editor.style.height = `${Math.max(editor.scrollHeight, 30)}px`;
}

editor.addEventListener('input', updateLineNumberGutter);
editorContainer.append(lineNumberGutter, editor);

customizeProgram!.addEventListener('click', () => {
    disableButtons();

    if (!isEditingProgram) {
        showProgramEditor(program);
        customizeProgram!.textContent = "Confirm";
        customizeProgram!.classList.remove('customizeProgram-button');
        customizeProgram!.classList.add('confirm');
        isEditingProgram = true;
        return;
    }

    const result = parseProgram(editor.value);

    if (!result.ok) {
        showProgramError(result.error, result.program);
        return;
    }

    updateProgram(result.program);
    isEditingProgram = false;
    customizeProgram!.textContent = "Customize Program";
    customizeProgram!.classList.remove('confirm');
    customizeProgram!.classList.add('customizeProgram-button');
    resetSimulator();
})

function showProgramEditor(program: Line[]): void {
    programStack!.replaceChildren();
    const instructionLines: string[] = [];

    const editorHeader = document.createElement('div');
    editorHeader.classList.add('editor-header');

    const editorTitle = document.createElement('h2');
    editorTitle.textContent = 'Add, Remove, or Edit any instruction in the form of either:';
    editorTitle.classList.add('editor-title');

    const editorFormat = document.createElement('div');
    
    const readFormat = document.createElement('h2');
    readFormat.textContent = 'R <cacheId> <address>';

    const writeFormat = document.createElement('h2');
    writeFormat.textContent = 'W <cacheId> <address> <value>';

    editorFormat.classList.add('editor-format');
    editorFormat.appendChild(readFormat);
    editorFormat.appendChild(writeFormat);

    for (const line of program) {
        const op = line.instruction;
        if (op.type == 'R') {
            instructionLines.push(`${op.type} ${op.cacheId} ${hexAddress(op.address)}`);
        } else {
            instructionLines.push(`${op.type} ${op.cacheId} ${hexAddress(op.address)} ${op.value}`);
        }
    }
    editor.value = instructionLines.join('\n');

    editorHeader.appendChild(editorTitle);
    editorHeader.appendChild(editorFormat);
    programStack!.append(editorHeader, editorContainer);
    updateLineNumberGutter();

    const errorInformation = document.createElement('div');
    errorInformation.id = 'errorInformation';
    programStack!.appendChild(errorInformation);
}

function showProgramError(errors: errorLine[], program: Line[]): void {
    const errorInformation = programStack!.querySelector<HTMLDivElement>('#errorInformation');
    if (!errorInformation) return;
    errorInformation.replaceChildren();
    errorInformation.style.marginTop = '20px';
    errorInformation.style.color = 'red';

    const errorTitle = document.createElement('h1');
    errorTitle.textContent = 'Invalid Lines:';
    errorTitle.style.margin = '10px';
    errorInformation.appendChild(errorTitle);

    const invalidLineNumbers = program.flatMap((line, index) =>
        line.valid ? [] : [line.lineNumber ?? index + 1]
    );

    for (let i = 0; i < invalidLineNumbers.length; i++) {
        const invalidLine = document.createElement('div');
        invalidLine.classList.add('invalid-line');

        const lineIndex = document.createElement('p');
        lineIndex.textContent = `Line ${invalidLineNumbers[i]}`;

        const lineErrors = document.createElement('div');
        lineErrors.classList.add('invalid-line-errors');

        for (let j = 0; j < errors[i].errors.length; j++) {
            const error = document.createElement('p');
            error.textContent = `${j + 1}. ${errors[i].errors[j]}`;
            lineErrors.appendChild(error);
        }

        invalidLine.appendChild(lineIndex);
        invalidLine.appendChild(lineErrors);
        errorInformation.appendChild(invalidLine);
    }
}