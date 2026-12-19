import './styles/main.css'
import { Memory } from './logic/memory.ts';
import { System, type Op } from './logic/system.ts';
import { type ProtocolType } from './logic/protocols.ts';
import { render } from './ui/renders.ts';
import { numCaches } from './ui/formBuilder.ts';
import type { Line } from './logic/programEditor.ts'
import { enableButtons} from './ui/controls.ts';
import { renderInformation} from './ui/informationRender.ts';
import { renderTutorial } from './ui/tutorialRender.ts';

export let protocol: ProtocolType = 'MSI';
export let memorySize = 0x0020;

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

const system = new System(numCaches, memory, protocol);
const MSISystem = new System(numCaches, MSImemory, 'MSI');
const MOSISystem = new System(numCaches, MOSImemory, 'MOSI');
const MESISystem = new System(numCaches, MESImemory, 'MESI');
const MOESISystem = new System(numCaches, MOESImemory, 'MOESI');

function nullRender() { return null };

const pages = {
    home: document.getElementById('main-container'),
    information: document.getElementById('information-page'),
    tutorial: document.getElementById('tutorial-page'),
    games: document.getElementById('games-page'),
};

type Page = keyof typeof pages;

export function showPage(activePage: Page): void {
    for (const [name, element] of Object.entries(pages)) {
        element!.hidden = name !== activePage;
    }
}

export const systems: System[] = [
    system,
    MSISystem,
    MOSISystem,
    MESISystem,
    MOESISystem,
];

export function updateProgram(newProgram: Line[]): void {
    program = [];

    for (let i = 0; i < newProgram.length; i++) {
        program.push(newProgram[i]);
    }

    enableButtons();
}

// Hardcoded for now before implementing some user inputted version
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

render(null);

// Remove this to have home page as default again
showPage('tutorial');
renderTutorial();