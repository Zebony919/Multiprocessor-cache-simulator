import { memory, systems, program } from '../main.ts';
import { hexAddress, render } from './renders.ts';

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
        system.load(program);
    });

    render(null);
}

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
customizeProgram!.addEventListener('click', () => {
    programStack!.replaceChildren();


    const editorHeader = document.createElement('div');
    editorHeader.classList.add('editor-header');

    const editorTitle = document.createElement('h2');
    editorTitle.textContent = 'Add, Remove, or Edit any instruction in the form of:';
    editorTitle.classList.add('editor-title');

    const editorFormat = document.createElement('h2');
    editorFormat.textContent = "Type CacheId Address Value";
    editorFormat.classList.add('editor-format');

    const editor = document.createElement('div');
    editor!.classList.add('editor');
    editor!.contentEditable = 'true';
    editor!.spellcheck = false;

    for (let i = 0; i < program.length; i++) {
        const op = program[i];

        if (op.type == 'R') {
            editor!.textContent += `${i + 1}. ${program[i].type} ${program[i].cacheId} ${hexAddress(program[i].address)}\n`;
        } else {
            editor!.textContent += `${i + 1}. ${program[i].type} ${program[i].cacheId} ${hexAddress(program[i].address)} ${op.value}\n`;
        }
    }

    editorHeader.appendChild(editorTitle);
    editorHeader.appendChild(editorFormat);
    programStack!.appendChild(editorHeader);
    programStack!.appendChild(editor);
})