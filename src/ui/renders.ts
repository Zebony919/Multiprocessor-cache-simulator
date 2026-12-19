import { numCaches, removeCache, renderForm } from './formBuilder.ts';
import { SetAssociativeCache } from '../logic/cache.ts';
import { type Event, type StepResult, System } from '../logic/system.ts';
import { type Memory } from '../logic/memory.ts';
import { type Line } from '../logic/programEditor.ts';
import { resetSimulator } from './controls.ts';

let cacheActionsDisabled = false;

export function setCacheActionsDisabled(disabled: boolean): void {
    cacheActionsDisabled = disabled;
    document.querySelectorAll<HTMLButtonElement>('#editCache, #removeCache').forEach((button) => {
        button.disabled = disabled;
        button.classList.toggle('disable', disabled);
    });
}

export function hexAddress(address: number): String {
    if (address < 0x0010) {
        return `0x000${address.toString(16).toUpperCase()}`;
    } else if (address < 0x0100) {
        return `0x00${address.toString(16).toUpperCase()}`;
    } else if (address < 0x1000) {
        return `0x0${address.toString(16).toUpperCase()}`;
    } else {
        return `0x${address.toString(16).toUpperCase()}`;
    }
};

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
};

function describeEvent(event: Event): string {
    if (event.type === 'bus') {
        return `Cache ${event.cpu} broadcasts ${event.message} for ${hexAddress(event.address)}`;
    } else if (event.type === 'stateChange') {
        return `Cache ${event.cpu} state ${event.from} -> ${event.to} at ${hexAddress(event.address)}`;
    } else if (event.type === 'flush') {
        return `Cache ${event.cpu} writes back the block at ${hexAddress(event.address)}`;
    } else if (event.type === 'memoryWrite') {
        return `Memory ${hexAddress(event.address)} <- ${event.value}`;
    }

    return `Cache ${event.cpu} fills ${hexAddress(event.address)} from ${
        event.source === 'memory' ? 'memory' : `Cache ${event.source}`
    }`;
};

export function updateMetricsSummary(systems: System[], summaryContainer?: HTMLElement): void {
    const protocolMetrics = systems.slice(1).map((system) => ({
        protocol: system.protocolType,
        ...system.getMetrics(),
    }));

    const getLeaders = (metric: 'hits' | 'misses' | 'writeBacks'): string => {
        const maximum = Math.max(...protocolMetrics.map((metrics) => metrics[metric]));
        return protocolMetrics
            .filter((metrics) => metrics[metric] === maximum)
            .map((metrics) => metrics.protocol)
            .join(', ');
    };

    const summaries = [
        ['Most Hits', getLeaders('hits')],
        ['Most Misses', getLeaders('misses')],
        ['Most Write Backs', getLeaders('writeBacks')],
    ] as const;

    if (summaryContainer) {
        summaryContainer.replaceChildren();
        for (const [label, protocols] of summaries) {
            const summary = document.createElement('p');
            summary.textContent = `${label}: ${protocols}`;
            summaryContainer.append(summary);
        }
        return;
    }

    const mostHits = document.getElementById("mostHits");
    const mostMisses = document.getElementById("mostMisses");
    const mostWriteBacks = document.getElementById("mostWriteBacks");
    if (mostHits) mostHits.textContent = `${summaries[0][0]}: ${summaries[0][1]}`;
    if (mostMisses) mostMisses.textContent = `${summaries[1][0]}: ${summaries[1][1]}`;
    if (mostWriteBacks) mostWriteBacks.textContent = `${summaries[2][0]}: ${summaries[2][1]}`;
};

export interface RenderContext {
    memorySize: number,
    memory: Memory,
    systems: System[],
    program: Line[],
};

export function render(curStep: StepResult | null, context: RenderContext): void {
    // Render current step of whole application
    // Caches Render
    const cacheDiv = document.getElementById("caches");
    cacheDiv!.replaceChildren();

    for (let id = 0; id < numCaches; id++) {
        const cache = context.systems[0].fetchCache(id);
        cacheDiv!.appendChild(renderCache(id, cache, {
            onEdit: (cache) => renderForm('Edit Cache', 'Submit', cache),
            onRemove: () => {
                removeCache(id);
                resetSimulator;
                render(null, context);
            },
        }));
    }

    cacheDiv!.classList.add('grid', 'grid-cols-1', 'md:grid-cols-2');

    const addressDiv = document.getElementById("addresses");
    if (addressDiv) renderMemoryStack(addressDiv, context.memory, context.memorySize, curStep);

    const instructionDiv = document.getElementById("instructions");
    if (instructionDiv) renderInstructionStack(instructionDiv, context.program, context.systems[0].pc);

    const eventContent = document.getElementById("eventContent");
    if (eventContent) renderEventLog(eventContent, context.systems[0]);

    const metricsContent = document.getElementById("metricsContent");
    if (metricsContent) renderMetricsTable(metricsContent, context.systems);
};

export interface CacheRenderActions {
    onEdit?: (cache: SetAssociativeCache) => void;
    onRemove?: (id: number) => void;
}

export function renderCache(
    id: number, 
    cache: SetAssociativeCache, 
    actions?: CacheRenderActions
): HTMLElement {
    // Render a single cache
    const cacheDiv = document.createElement("div");
    const cacheHeader = document.createElement("div");
    cacheHeader.style.display = "flex";
    cacheHeader.style.justifyContent = "space-between";
    cacheHeader.style.alignItems = "center";

    const cacheTitle = document.createElement("h1");
    cacheTitle.textContent = `Cache ${id}`;
    cacheHeader.appendChild(cacheTitle);

    const cacheButtons = document.createElement("div");
    cacheButtons.style.display = "flex";
    cacheButtons.style.gap = "20px";

    const editCacheButton = document.createElement("button");
    editCacheButton.id = "editCache";
    editCacheButton.textContent = "Edit";
    editCacheButton.disabled = cacheActionsDisabled;
    editCacheButton.classList.toggle('disable', cacheActionsDisabled);

    editCacheButton.addEventListener('click', () => actions?.onEdit);
    cacheButtons.appendChild(editCacheButton);

    const removeCacheButton = document.createElement("button");
    removeCacheButton.id = "removeCache";
    removeCacheButton.textContent = "x";
    removeCacheButton.disabled = cacheActionsDisabled;
    removeCacheButton.classList.toggle('disable', cacheActionsDisabled);

    removeCacheButton.addEventListener('click', () => actions?.onRemove)
    cacheButtons.appendChild(removeCacheButton);

    cacheHeader.appendChild(cacheButtons);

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

    cacheDiv.appendChild(cacheHeader);
    cacheDiv.appendChild(table);
    return cacheDiv;
};

export function renderMemoryStack(
    addressDiv: HTMLElement,
    memoryData: Pick<Memory, 'read'>,
    size: number,
    curStep: StepResult | null,
): void {
    addressDiv.replaceChildren();
    let modifiedRow: HTMLElement | null = null;

    const memoryTable = document.createElement("table");
    const memoryBody = memoryTable.createTBody();

    const memoryHeader = memoryBody.insertRow();
    memoryHeader.style.color = "green";
    memoryHeader.insertCell().textContent = "Address";
    memoryHeader.insertCell().textContent = "Value";

    for (let i = 0; i < size; i++) {
        let memoryRow = memoryBody.insertRow();

        if (curStep != null) {
            if (curStep.op.type == 'W' && i == curStep.op.address) {
                memoryRow.classList.add('modifiedMemory');
                modifiedRow = memoryRow;
            }
        }

        let hexAddressString: String = hexAddress(i);

        const addressCell = memoryRow.insertCell();
        addressCell.textContent = `${hexAddressString}`;

        const valueCell = memoryRow.insertCell();
        valueCell.textContent = `${memoryData.read(i)}`;
    }

    addressDiv!.appendChild(memoryTable);

    if (addressDiv && modifiedRow) scrollWithin(addressDiv, modifiedRow);
}

export function renderInstructionStack(
    instructionDiv: HTMLElement,
    instructions: Line[],
    programCounter: number | null,
): void {
    instructionDiv.replaceChildren();
    let currentInstruction: HTMLElement | null = null;

    const instructionTable = document.createElement("table");
    const instructionBody = instructionTable.createTBody();

    for (let i = 0; i < instructions.length; i++) {
        const op = instructions[i].instruction;
        const instructionRow = instructionBody.insertRow();

        if (programCounter !== null && (i + 1) == programCounter) {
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

    instructionDiv.appendChild(instructionTable);
    if (currentInstruction) scrollWithin(instructionDiv, currentInstruction);
}

export function renderEventLog(
    addressDiv: HTMLElement,
    system: System,
) {
    addressDiv.replaceChildren();

    for (let i = 0; i < system.allEvents.length; i++) {
        const curEvents = system.allEvents[i];

        const stepHeading = document.createElement('p');
        stepHeading.textContent = `Step ${i + 1}`;  
        stepHeading.style.fontWeight = 'bold';
        stepHeading.style.paddingTop = '20px';
        stepHeading.style.paddingLeft = '20px';

        addressDiv.appendChild(stepHeading);

        for (let j = 0; j < curEvents.length; j++) {
            const event = curEvents[j];
            const newLog = document.createElement('p');

            newLog.textContent = describeEvent(event);
            newLog.style.paddingLeft = '20px';

            addressDiv.appendChild(newLog);
        }
    }
}

export function renderMetricsTable(
    addressDiv: HTMLElement,
    systems: System[],
) {
    addressDiv.replaceChildren();

    const table = document.createElement("table");
    const body = table.createTBody();

    const headerRow = body.insertRow();
    headerRow.style.fontWeight = 'bold';
    headerRow.insertCell().textContent = 'Protocol';
    headerRow.insertCell().textContent = "Hits";
    headerRow.insertCell().textContent = "Misses";
    headerRow.insertCell().textContent = "Write-backs";

    const MSIRow = body.insertRow();
    MSIRow.insertCell().textContent = 'MSI';
    MSIRow.insertCell().textContent = String(systems[1].getMetrics().hits);
    MSIRow.insertCell().textContent = String(systems[1].getMetrics().misses);
    MSIRow.insertCell().textContent = String(systems[1].getMetrics().writeBacks);

    const MOSIRow = body.insertRow();
    MOSIRow.insertCell().textContent = 'MOSI';
    MOSIRow.insertCell().textContent = String(systems[2].getMetrics().hits);
    MOSIRow.insertCell().textContent = String(systems[2].getMetrics().misses);
    MOSIRow.insertCell().textContent = String(systems[2].getMetrics().writeBacks);

    const MESIRow = body.insertRow();
    MESIRow.insertCell().textContent = 'MESI';
    MESIRow.insertCell().textContent = String(systems[3].getMetrics().hits);
    MESIRow.insertCell().textContent = String(systems[3].getMetrics().misses);
    MESIRow.insertCell().textContent = String(systems[3].getMetrics().writeBacks);

    const MOESIRow = body.insertRow();
    MOESIRow.insertCell().textContent = 'MOESI';
    MOESIRow.insertCell().textContent = String(systems[4].getMetrics().hits);
    MOESIRow.insertCell().textContent = String(systems[4].getMetrics().misses);
    MOESIRow.insertCell().textContent = String(systems[4].getMetrics().writeBacks);

    addressDiv.appendChild(table);
    updateMetricsSummary(systems);
}