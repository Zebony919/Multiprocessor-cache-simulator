import './styles/main.css'
import { Memory } from './logic/memory.ts';
import { System } from './logic/system.ts';
import { type ProtocolType } from './logic/protocols.ts';
import { type CacheRenderActions, render } from './ui/renders.ts';
import { renderForm, removeCache, initializeForms } from './ui/formBuilder.ts';
import { type Line, initializeProgramParser } from './logic/programParser.ts'
import { enableButtons, initializeControls, resetSimulator } from './ui/controls.ts';
import { renderTutorial } from './ui/pages/tutorialRender.ts';
import { renderInformation } from './ui/pages/informationRender.ts';
import { renderGames } from './ui/pages/gamesRender.ts';

export let protocol: ProtocolType = 'MSI';
export let memorySize = 0x0100;
export let defaultNumCaches = 4;
export let program: Line[] = [
    { valid: true, instruction: { cacheId: 0, type: 'R', address: 0x0000 } },
    { valid: true, instruction: { cacheId: 0, type: 'W', address: 0x0000, value: 10 } },
    { valid: true, instruction: { cacheId: 1, type: 'R', address: 0x0000 } },
    { valid: true, instruction: { cacheId: 2, type: 'R', address: 0x0000 } },
    { valid: true, instruction: { cacheId: 1, type: 'W', address: 0x0000, value: 25 } },
    { valid: true, instruction: { cacheId: 2, type: 'R', address: 0x0004 } },
    { valid: true, instruction: { cacheId: 0, type: 'R', address: 0x0004 } },
    { valid: true, instruction: { cacheId: 2, type: 'W', address: 0x0004, value: 99 } },
    { valid: true, instruction: { cacheId: 0, type: 'R', address: 0x0000 } },
    { valid: true, instruction: { cacheId: 2, type: 'W', address: 0x0000, value: 77 } },
    { valid: true, instruction: { cacheId: 0, type: 'R', address: 0x0000 } },
    { valid: true, instruction: { cacheId: 0, type: 'W', address: 0x0000, value: 15 } },
    { valid: true, instruction: { cacheId: 1, type: 'R', address: 0x0000 } },
    { valid: true, instruction: { cacheId: 2, type: 'R', address: 0x0000 } },
    { valid: true, instruction: { cacheId: 1, type: 'W', address: 0x0000, value: 20 } },
    { valid: true, instruction: { cacheId: 2, type: 'R', address: 0x0004 } },
    { valid: true, instruction: { cacheId: 0, type: 'R', address: 0x0004 } },
    { valid: true, instruction: { cacheId: 2, type: 'W', address: 0x0004, value: 90 } },
    { valid: true, instruction: { cacheId: 0, type: 'R', address: 0x0000 } },
    { valid: true, instruction: { cacheId: 2, type: 'W', address: 0x001F, value: 70 } },
];

export const memory = new Memory();
export const MSImemory = new Memory();
export const MOSImemory = new Memory();
export const MESImemory = new Memory();
export const MOESImemory = new Memory();

const system = new System(defaultNumCaches, memory, protocol);
const MSISystem = new System(defaultNumCaches, MSImemory, 'MSI');
const MOSISystem = new System(defaultNumCaches, MOSImemory, 'MOSI');
const MESISystem = new System(defaultNumCaches, MESImemory, 'MESI');
const MOESISystem = new System(defaultNumCaches, MOESImemory, 'MOESI');

export const systems: System[] = [
    system,
    MSISystem,
    MOSISystem,
    MESISystem,
    MOESISystem,
];

const renderContext = {
    memorySize,
    memory,
    systems,
    program,
};

const pages = {
    home: document.getElementById('main-container'),
    information: document.getElementById('information-page'),
    tutorial: document.getElementById('tutorial-page'),
    games: document.getElementById('games-page'),
};

export type Page = keyof typeof pages;

export function showPage(activePage: Page): void {
    for (const [name, element] of Object.entries(pages)) {
        element!.hidden = name !== activePage;
    }
};

export function getActivePage(): Page | undefined {
    const activeEntry = Object.entries(pages).find(([_, element]) => element && !element.hidden);
    return activeEntry?.[0] as Page | undefined;
};

export function updateProgram(newProgram: Line[]): void {
    program = [];

    for (let i = 0; i < newProgram.length; i++) {
        program.push(newProgram[i]);
    }

    enableButtons();
};

const cacheActions: CacheRenderActions = {
    onEdit(cache) {
        renderForm('Edit Cache', 'Submit', renderContext, cache)
    },

    onRemove(id) {
        removeCache(id);
        resetSimulator(renderContext);
        render(null, renderContext, cacheActions);
    }
}

initializeControls({
    context: renderContext,
    showPage,
    getActivePage,
    updateProgram,
    rerender: () => render(null, renderContext, cacheActions),
    reset: () => resetSimulator(renderContext),
});

initializeForms({
    context: renderContext,
    rerender: () => render(null, renderContext, cacheActions),
    reset: () => resetSimulator(renderContext),
});

initializeProgramParser(renderContext)

// Default Values for system
systems.forEach((system) => {
    system.writeToMemory(0x0000, 12);
    system.writeToMemory(0x0001, 24);
    system.writeToMemory(0x0002, 17);
    system.writeToMemory(0x0003, 36);

    system.writeToMemory(0x0004, 14);
    system.writeToMemory(0x0008, 20);
});

systems.forEach((system) => {
    system.load(program.map((line) => line.instruction));
});

render(
    null,
    renderContext,
    cacheActions,
);

// Remove this to have home page as default again
showPage('games');
renderGames();