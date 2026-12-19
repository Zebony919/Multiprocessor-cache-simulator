import { memory, systems, program, showPage, updateProgram } from '../main.ts';
import { render, setCacheActionsDisabled } from './renders.ts';
import { ProgramEditor } from './programEditor.ts';
import { parseProgram } from '../logic/programEditor.ts';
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
const programEditor = programStack ? new ProgramEditor(programStack) : null;

customizeProgram!.addEventListener('click', () => {
    disableButtons();

    if (!isEditingProgram) {
        programEditor?.open(program);
        customizeProgram!.textContent = "Confirm";
        customizeProgram!.classList.remove('customizeProgram-button');
        customizeProgram!.classList.add('confirm');
        isEditingProgram = true;
        return;
    }

    const result = parseProgram(programEditor?.editor.value ?? '');

    if (!result.ok) {
        programEditor?.showErrors(result.error, result.program);
        return;
    }

    updateProgram(result.program);
    isEditingProgram = false;
    customizeProgram!.textContent = "Customize Program";
    customizeProgram!.classList.remove('confirm');
    customizeProgram!.classList.add('customizeProgram-button');
    resetSimulator();
})