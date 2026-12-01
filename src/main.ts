import './style.css'
import { Memory } from './memory.ts';
import { SetAssociativeCache } from './cache.ts';
import { System, type StepResult, type Op } from './system.ts';
import { type ProtocolType } from './protocols.ts';

let numCaches = 4;
let protocol: ProtocolType = 'MSI';
let memorySize = 0x0020;
const memory = new Memory();
const system = new System(numCaches, memory, protocol);

// Hardcoded for now before implementing some user inputted version
memory.write(0x0000, 12);
memory.write(0x0004, 14);
memory.write(0x0008, 20);

const program: Op[] = [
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

system.load(program);

function render(curStep: StepResult | null): void {
    // Render current step of whole application
    // Caches Render
    const cacheDiv = document.getElementById("caches");
    cacheDiv!.replaceChildren();

    for (let i = 0; i < numCaches; i++) {
        cacheDiv!.appendChild(renderCache(i, system.fetchCache(i)));
    }

    cacheDiv!.classList.add('grid', 'grid-cols-1', 'md:grid-cols-2');

    // Memory Stack render
    const addressDiv = document.getElementById("addresses");
    addressDiv!.replaceChildren();
    let modifiedRow: HTMLElement | null = null;

    const memoryTable = document.createElement("table");
    const memoryBody = memoryTable.createTBody();

    const memoryHeader = memoryBody.insertRow();
    memoryHeader.style.color = "green";
    memoryHeader.insertCell().textContent = "Address";
    memoryHeader.insertCell().textContent = "Value";

    for (let i = 0; i < memorySize; i++) {
        let memoryRow = memoryBody.insertRow();

        if (curStep != null) {
            if (curStep.op.type == 'W' && i == curStep.op.address) {
                memoryRow.classList.add('modifiedMemory');
                modifiedRow = memoryRow;
            }
        }

        memoryRow.scrollIntoView({
            behavior: "smooth",
            block: "nearest",   
            inline: "nearest"
        })

        let hexAddressString: String = hexAddress(i);

        const addressCell = memoryRow.insertCell();
        addressCell.textContent = `${hexAddressString}`;

        const valueCell = memoryRow.insertCell();
        valueCell.textContent = `${memory.read(i)}`;
    }

    addressDiv!.appendChild(memoryTable);

    modifiedRow?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",   
        inline: "nearest"
    });

    // Instruction stack render
    const instructionDiv = document.getElementById("instructions");
    instructionDiv!.replaceChildren();
    let currentInstruction: HTMLElement | null = null;

    const instructionTable = document.createElement("table");
    const instructionBody = instructionTable.createTBody();

    for (let i = 0; i < program.length; i++) {
        const op = program[i];
        const instructionRow = instructionBody.insertRow();

        if ((i + 1) == system.pc) {
            instructionRow.classList.add('activeInstruction');
            currentInstruction = instructionRow;
        }

        const instructionCell = instructionRow.insertCell();

        if (op.type == 'R') {
            instructionCell.textContent = `${i + 1}. CacheId: ${op.cacheId} | Type: ${op.type} | Address: ${hexAddress(op.address)}`
        } else if (op.type == 'W') {
            instructionCell.textContent = `${i + 1}. CacheId: ${op.cacheId} | Type: ${op.type} | Address: ${hexAddress(op.address)} | Value: ${op.value}`
        }
    }

    instructionDiv!.appendChild(instructionTable);
    currentInstruction?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "nearest",
    });
};

function renderCache(id: number, cache: SetAssociativeCache): HTMLElement {
    // Render a single cache
    const cacheDiv = document.createElement("div");

    const cacheTitle = document.createElement("h1");
    cacheTitle.textContent = `Cache ${id}`;
    cacheDiv.appendChild(cacheTitle);

    const table = document.createElement("table");
    const body = table.createTBody();

    const headerRow = body.insertRow();
    headerRow.style.backgroundColor = 'white';
    headerRow.insertCell().textContent = "Set/Way";
    headerRow.insertCell().textContent = "State";
    headerRow.insertCell().textContent = "Tag";

    const dataHeader = document.createElement("td");
    dataHeader.colSpan = 4;
    dataHeader.textContent = "Data";
    dataHeader.style.textAlign = "center";
    headerRow.appendChild(dataHeader);

    for (let set = 0; set < cache.numSets; set++) {
        for (let way = 0; way < cache.numWays; way++) {
            const foundLine = cache.fetchLineIndicies(set, way);

            const data = foundLine.data;
            const state = foundLine.state;
            let backgroundColor: string;

            const row = body.insertRow();

            const setWayCell = row.insertCell();
            setWayCell.textContent = `${set}/${way}`;
            setWayCell.classList.add('setWayCell');

            row.insertCell().textContent = state;
            row.insertCell().textContent = String(foundLine.tag);

            data.forEach((value: number) => {
                const cell = row.insertCell();
                cell.classList.add('max-height:10px');
                cell.textContent = String(value);
            })

            if (state == 'M') {
                backgroundColor = 'red';
            } else if (state == 'O') {
                backgroundColor = 'orange'
            } else if (state == 'E') {
                backgroundColor = 'green'
            } else if (state == 'S') {
                backgroundColor = 'yellow'
            } else { // If in State I
                backgroundColor = 'white';
            }

            row.style.backgroundColor = backgroundColor;
        }
    }

    cacheDiv.appendChild(table);
    return cacheDiv;
};

function hexAddress(address: number): String {
    if (address < 0x0010) {
        return `0x000${address.toString(16).toUpperCase()}`;
    } else if (address < 0x0100) {
        return `0x00${address.toString(16).toUpperCase()}`;
    } else if (address < 0x1000) {
        return `0x0${address.toString(16).toUpperCase()}`;
    } else {
        return `0x${address.toString(16).toUpperCase()}`;
    }
}

function addFormField(parent: HTMLElement, labelText: string, name: string, type: string = "text"): HTMLInputElement {
    const wrapper = document.createElement("div");

    const label = document.createElement("label");
    label.textContent = labelText;

    const input = document.createElement("input");
    input.classList.add('bg-white');
    input.type = type;
    input.name = name;

    wrapper.append(label, input);
    parent.appendChild(wrapper);

    return input;
}

function resetSimulator() {
    memory.clearMemory();

    // Hardcoded for now 
    memory.write(0x0000, 12);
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

const newCacheForm = document.getElementById("newCacheForm");
const formWrapperElement = document.getElementById("formWrapper");

if (!(newCacheForm instanceof HTMLElement)) {
    throw new Error("Missing #newCacheForm overlay");
}

if (!(formWrapperElement instanceof HTMLFormElement)) {
    throw new Error("Missing #formWrapper form");
}

const formWrapper = formWrapperElement;

const addCacheButton = document.getElementById("addCache");
addCacheButton?.addEventListener('click', () => {
    formWrapper.replaceChildren();
    formWrapper.classList.add('new-cache-dialog');
    
    const formHeader = document.createElement("h1");
    formHeader.textContent = "New Cache";
    formWrapper.appendChild(formHeader);

    addFormField(formWrapper, "Num. Lines: ", "Num. Lines");
    addFormField(formWrapper, "Blocksize: ", "Blocksize");

    const submitButton = document.createElement("button");
    submitButton.classList.add('bg-green-900');
    submitButton.type = "submit";
    submitButton.textContent = "Add New Cache";
    formWrapper.appendChild(submitButton);

    newCacheForm.classList.add('is-open');
    render(null);
})

formWrapper.addEventListener('submit', (event: SubmitEvent) => {
    event.preventDefault();

    const formData = new FormData(formWrapper);
    const numOfLines = formData.get("Num. Lines");
})

render(null);