import { memory, system, program } from '../main.ts';
import { render } from './renders.ts';

export function resetSimulator() {
    memory.clearMemory();

    // Hardcoded for now 
    memory.write(0x0000, 12);
    memory.write(0x0001, 24);
    memory.write(0x0002, 17);
    memory.write(0x0003, 36);

    memory.write(0x0004, 14);
    memory.write(0x0008, 20);

    system.clearCaches();
    system.load(program);
    render(null);
}

const stepButton = document.getElementById("step");
stepButton!.addEventListener('click', () => {
    // Move Cache through one step in the program
    const curStep = system.step();

    if (curStep != null) {
        render(curStep);
    }
});

const resetButton = document.getElementById("reset");
resetButton!.addEventListener('click', () => {
    resetSimulator();
});

const previousButton = document.getElementById("previous");
previousButton!.addEventListener('click', () => {
    // move back one step in the program by resetting and running n - 1 steps
    const oldPc = system.pc;

    system.clearCaches();
    system.load(program);

    for (let i = 0; i < oldPc - 1; i++) {
        system.step();
    }

    render(null);
})

const msiButton = document.getElementById("msiActive");
msiButton!.addEventListener('click', () => {
    msiButton!.id = 'msiActive';
    mesiButton!.id = 'mesi';
    mosiButton!.id = 'mosi';
    moesiButton!.id = 'moesi';

    system.changeProtocol('MSI');
    resetSimulator();
});

const mesiButton = document.getElementById("mesi");
mesiButton!.addEventListener('click', () => {
    msiButton!.id = 'msi';
    mesiButton!.id = 'mesiActive';
    mosiButton!.id = 'mosi';
    moesiButton!.id = 'moesi';

    system.changeProtocol('MESI');
    resetSimulator();
});

const mosiButton = document.getElementById("mosi");
mosiButton!.addEventListener('click', () => {
    msiButton!.id = 'msi';
    mesiButton!.id = 'mesi';
    mosiButton!.id = 'mosiActive';
    moesiButton!.id = 'moesi';

    system.changeProtocol('MOSI');
    resetSimulator();
});

const moesiButton = document.getElementById("moesi");
moesiButton!.addEventListener('click', () => {
    msiButton!.id = 'msi';
    mesiButton!.id = 'mesi';
    mosiButton!.id = 'mosi';
    moesiButton!.id = 'moesiActive';

    system.changeProtocol('MOESI');
    resetSimulator();
});