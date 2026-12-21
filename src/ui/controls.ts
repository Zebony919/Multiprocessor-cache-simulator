import { type RenderContext, type ControlsDependencies } from './types.ts';
import { setCacheActionsDisabled } from './renders.ts';
import { ProgramEditor } from './programEditor.ts';
import { type Line, parseProgram } from '../logic/programParser.ts';
import { renderInformation } from './pages/informationRender.ts';
import { renderTutorial } from './pages/tutorialRender.ts';
import { renderGames } from './pages/gamesRender.ts';

let dependencies: ControlsDependencies;
export function initializeControls(inputDependencies: ControlsDependencies): void {
    dependencies = inputDependencies;
}

export function resetSimulator(context: RenderContext) {
    context.memory.clearMemory();

    // Hardcoded for now 
    context.systems.forEach((system) => {
        system.writeToMemory(0x0000, 12);
        system.writeToMemory(0x0001, 24);
        system.writeToMemory(0x0002, 17);
        system.writeToMemory(0x0003, 36);
    
        system.writeToMemory(0x0004, 14);
        system.writeToMemory(0x0008, 20);

        system.clearEventList();
        system.clearCaches();
        system.load(context.program.map((line) => line.instruction));
    });

    dependencies.rerender();
}

export function enableButtons(): void {
    setCacheActionsDisabled(false);

    const stepButton = document.getElementById('step') as HTMLButtonElement;
    stepButton!.disabled = false;

    const previousButton = document.getElementById('previous') as HTMLButtonElement;
    previousButton!.disabled = false;

    const resetButton = document.getElementById('reset') as HTMLButtonElement;
    resetButton!.disabled = false;

    const msiButton = document.querySelector<HTMLButtonElement>('#msi, #msiActive');
    msiButton!.disabled = false;

    const mesiButton = document.querySelector<HTMLButtonElement>('#mesi, #mesiActive');
    mesiButton!.disabled = false;

    const mosiButton = document.querySelector<HTMLButtonElement>('#mosi, #mosiActive');
    mosiButton!.disabled = false;

    const moesiButton = document.querySelector<HTMLButtonElement>('#moesi, #moesiActive');
    moesiButton!.disabled = false;

    const addNewCacheButton = document.querySelector<HTMLButtonElement>('#addCache');
    addNewCacheButton!.disabled = false;

    const homeNavButton = document.querySelector<HTMLButtonElement>('#home-render');
    homeNavButton!.disabled = false;

    const infoNavButton = document.querySelector<HTMLButtonElement>('#information-render');
    infoNavButton!.disabled = false;

    const tutorialNavButton = document.querySelector<HTMLButtonElement>('#tutorial-render');
    tutorialNavButton!.disabled = false;

    const gameNavButton = document.querySelector<HTMLButtonElement>('#games-render');
    gameNavButton!.disabled = false;
};

function disableButtons(): void {
    setCacheActionsDisabled(true);

    const stepButton = document.getElementById('step') as HTMLButtonElement;
    stepButton!.disabled = true;

    const previousButton = document.getElementById('previous') as HTMLButtonElement;
    previousButton!.disabled = true;

    const resetButton = document.getElementById('reset') as HTMLButtonElement;
    resetButton!.disabled = true;

    const msiButton = document.querySelector<HTMLButtonElement>('#msi, #msiActive');
    msiButton!.disabled = true;

    const mesiButton = document.querySelector<HTMLButtonElement>('#mesi, #mesiActive');
    mesiButton!.disabled = true;

    const mosiButton = document.querySelector<HTMLButtonElement>('#mosi, #mosiActive');
    mosiButton!.disabled = true;

    const moesiButton = document.querySelector<HTMLButtonElement>('#moesi, #moesiActive');
    moesiButton!.disabled = true;

    const addNewCacheButton = document.querySelector<HTMLButtonElement>('#addCache');
    addNewCacheButton!.disabled = true;

    const homeNavButton = document.querySelector<HTMLButtonElement>('#home-render');
    homeNavButton!.disabled = true;

    const infoNavButton = document.querySelector<HTMLButtonElement>('#information-render');
    infoNavButton!.disabled = true;

    const tutorialNavButton = document.querySelector<HTMLButtonElement>('#tutorial-render');
    tutorialNavButton!.disabled = true;

    const gameNavButton = document.querySelector<HTMLButtonElement>('#games-render');
    gameNavButton!.disabled = true;
};

const homeNavButton = document.getElementById("home-render");
homeNavButton!.addEventListener('click', () => {
    dependencies.showPage('home');
    dependencies.rerender();
})

const informationNavButton = document.getElementById("information-render");
informationNavButton!.addEventListener('click', () => {
    dependencies.showPage('information');
    renderInformation();
})

const tutorialNavButton = document.getElementById("tutorial-render");
tutorialNavButton!.addEventListener('click', () => {
    dependencies.showPage('tutorial');
    renderTutorial(dependencies.context);
})

const gamesNavButton = document.getElementById("games-render");
gamesNavButton!.addEventListener('click', () => {
    dependencies.showPage('games');
    renderGames();
})

const stepButton = document.getElementById("step");

function stepProgram() {
    // Move Cache through one step in the program
    dependencies.context.systems.forEach((system) => {
        const curStep = system.step();

        if (curStep != null) {
            system.addEventList(curStep.events);
            dependencies.rerender();
        }
    });
}

stepButton!.addEventListener('click', () => {
    stepProgram();
});

const previousButton = document.getElementById("previous");

function previousProgram() {
    // move back one step in the program by resetting and running n - 1 steps
    const stepsToReplay = Math.max(0, dependencies.context.systems[0].pc - 1);

    resetSimulator(dependencies.context);

    for (let i = 0; i < stepsToReplay; i++) {
        dependencies.context.systems.forEach((system) => {
            const curStep = system.step();
            if (curStep) system.addEventList(curStep.events);
        });
    }

    dependencies.rerender();
}   

previousButton!.addEventListener('click', () => {
    previousProgram();
});

const resetButton = document.getElementById("reset");
resetButton!.addEventListener('click', () => {
    resetSimulator(dependencies.context);
});

const msiButton = document.getElementById("msiActive");

function msiLogic() {
    msiButton!.id = 'msiActive';
    mesiButton!.id = 'mesi';
    mosiButton!.id = 'mosi';
    moesiButton!.id = 'moesi';

    dependencies.context.systems[0].changeProtocol('MSI');
    resetSimulator(dependencies.context);
}

msiButton!.addEventListener('click', () => {
    msiLogic();
});

const mesiButton = document.getElementById("mesi");

function mesiLogic() {
    msiButton!.id = 'msi';
    mesiButton!.id = 'mesiActive';
    mosiButton!.id = 'mosi';
    moesiButton!.id = 'moesi';

    dependencies.context.systems[0].changeProtocol('MESI');
    resetSimulator(dependencies.context);
};

mesiButton!.addEventListener('click', () => {
    mesiLogic();
});

const mosiButton = document.getElementById("mosi");

function mosiLogic() {
    msiButton!.id = 'msi';
    mesiButton!.id = 'mesi';
    mosiButton!.id = 'mosiActive';
    moesiButton!.id = 'moesi';

    dependencies.context.systems[0].changeProtocol('MOSI');
    resetSimulator(dependencies.context);
};

mosiButton!.addEventListener('click', () => {
    mosiLogic();
});

const moesiButton = document.getElementById("moesi");

function moesiLogic() {
    msiButton!.id = 'msi';
    mesiButton!.id = 'mesi';
    mosiButton!.id = 'mosi';
    moesiButton!.id = 'moesiActive';

    dependencies.context.systems[0].changeProtocol('MOESI');
    resetSimulator(dependencies.context);
};

moesiButton!.addEventListener('click', () => {
    moesiLogic();
});

const programStack = document.getElementById("instructions");
const customizeProgram = document.getElementById("customizeProgram-button");
let isEditingProgram = false;
const programEditor = programStack ? new ProgramEditor(programStack) : null;

function customizeProgramLogic() {
    disableButtons();

    if (!isEditingProgram) {
        programEditor?.open(dependencies.context.program);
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

    dependencies.updateProgram(result.program);
    isEditingProgram = false;
    customizeProgram!.textContent = "Customize Program";
    customizeProgram!.classList.remove('confirm');
    customizeProgram!.classList.add('customizeProgram-button');
    resetSimulator(dependencies.context);
};

customizeProgram!.addEventListener('click', () => {
    customizeProgramLogic();
})

document.addEventListener('keydown', (event: KeyboardEvent) => {
    const activePage = dependencies.getActivePage();

    if (activePage != 'home' || (
        event.ctrlKey || event.shiftKey || event.altKey
    )) return;

    const key = event.key.toLowerCase();

    if (key == 'c') {
        event.preventDefault();
        customizeProgramLogic();
    } 

    if (isEditingProgram) return;

    if (event.key == 'ArrowRight') {
        event.preventDefault();
        stepProgram();
    } else if (event.key == 'ArrowLeft') {
        event.preventDefault();
        previousProgram();
    } else if (key == 'r') {
        event.preventDefault();
        resetSimulator(dependencies.context);
    } else if (key == '1') {
        event.preventDefault();
        msiLogic();
    } else if (key == '2') {
        event.preventDefault();
        mesiLogic();
    } else if (key == '3') {
        event.preventDefault();
        mosiLogic();
    } else if (key == '4') {
        event.preventDefault();
        moesiLogic();
    }
});