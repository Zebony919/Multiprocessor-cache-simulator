import './style.css'
import { Memory } from './logic/memory.ts';
import { System, type Op } from './logic/system.ts';
import { type ProtocolType } from './logic/protocols.ts';
import { render } from './ui/renders.ts';
import { numCaches } from './ui/formBuilder.ts';
import { type Line } from './logic/programEditor.ts';
import './ui/controls.ts';

export let protocol: ProtocolType = 'MSI';
export let memorySize = 0x0020;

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

export const systems: System[] = [
    system,
    MSISystem,
    MOSISystem,
    MESISystem,
    MOESISystem,
];

export function updateProgram(newProgram: Line[]): void {
    // program = newProgram;
    return;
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

export let program: Op[] = [
    { cacheId: 0, type: 'R', address: 0x0000 },
    { cacheId: 0, type: 'W', address: 0x0000, value: 10 },
    { cacheId: 1, type: 'R', address: 0x0000 },
    { cacheId: 2, type: 'R', address: 0x0000 },
    { cacheId: 1, type: 'W', address: 0x0000, value: 25 },
    { cacheId: 2, type: 'R', address: 0x0004 },
    { cacheId: 0, type: 'R', address: 0x0004 },
    { cacheId: 2, type: 'W', address: 0x0004, value: 99 },
    { cacheId: 0, type: 'R', address: 0x0000 },
    { cacheId: 2, type: 'W', address: 0x0000, value: 77 },
    { cacheId: 0, type: 'R', address: 0x0000 },
    { cacheId: 0, type: 'W', address: 0x0000, value: 15 },
    { cacheId: 1, type: 'R', address: 0x0000 },
    { cacheId: 2, type: 'R', address: 0x0000 },
    { cacheId: 1, type: 'W', address: 0x0000, value: 20 },
    { cacheId: 2, type: 'R', address: 0x0004 },
    { cacheId: 0, type: 'R', address: 0x0004 },
    { cacheId: 2, type: 'W', address: 0x0004, value: 90 },
    { cacheId: 0, type: 'R', address: 0x0000 },
    { cacheId: 2, type: 'W', address: 0x001F, value: 70 },
];

systems.forEach((system) => {
    system.load(program);
});

render(null);