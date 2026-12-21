import { type RenderContext} from '../types.ts';
import { SetAssociativeCache } from '../../logic/cache.ts';
import { Memory } from '../../logic/memory.ts';
import { System } from '../../logic/system.ts';
import { ProgramEditor } from '../programEditor.ts';
import { type Line } from '../../logic/programParser.ts';
import { parseProgram } from '../../logic/programParser.ts';
import { SimulatorController } from '../simulatorController.ts';
import { renderCache, 
         renderInstructionStack, 
         renderMemoryStack, 
         renderEventLog, 
         renderMetricsTable, 
         updateMetricsSummary 
} from '../renders.ts';

export function renderTutorial(context: RenderContext): void {
    const tutorialMemory = new Memory();
    const tutorialCache = new SetAssociativeCache(0, tutorialMemory, 4, 2, 2);

    function createTutorialEventSystem(context: RenderContext): System {
        const instructions = context.program
            .filter((line) => line.valid)
            .map((line) => line.instruction);
        const cacheCount = Math.max(1, ...instructions.map((instruction) => instruction.cacheId + 1));
        const system = new System(cacheCount, new Memory(), 'MSI');

        system.load(instructions);
        let result = system.step();
        while (result) {
            system.addEventList(result.events);
            result = system.step();
        }

        return system;
    }

    // Components for the activity
    const yourMemory = new Memory();
    const yourCache = new SetAssociativeCache(1, yourMemory, 4, 2, 2);
    const yourSystem = new System(0, yourMemory, 'MSI');
    yourSystem.addCache(yourCache);

    let yourProgram: Line[] = [
        { valid: true, instruction: { cacheId: 0, type: 'R', address: 0x0000 } },
        { valid: true, instruction: { cacheId: 0, type: 'W', address: 0x0000, value: 20 } },
        { valid: true, instruction: { cacheId: 0, type: 'R', address: 0x0001 } },
    ];

    const targetMemory = new Memory();
    const targetCache = new SetAssociativeCache(2, targetMemory, 4, 2, 2);
    targetCache.sets[0][0].state = 'S';
    targetCache.sets[0][1].state = 'S';
    targetCache.sets[0][1].tag = 1;
    const targetSystem = new System(0, targetMemory, 'MSI');
    targetSystem.addCache(targetCache);

    const tutorialIntro = `
        The main goal of this simulation is to make it easier to learn coherence protocols, 
        more specifically MSI/MESI/MOSI/MOESI, and how caches talk to each other in real time 
        based on some program containing local reads and writes. This page will take you 
        through the main components and features of the simulation and how to use them.
    `;

    const cacheExplanation = `
        We'll start with the most important component being the cache itself. It is divided 
        into a table with the columns Set/Way, State, Tag, and Data. The Set/Way column shows 
        which line belongs to which with the amounts of Sets and Ways being modifiable with the 
        edit button which can be seen in the home page. This makes it easy to create the 
        different types of cache's like a direct-mapped cache (One Set, N Ways), fully-associative  
        cache (N Sets, 1 Way), or a set-associative cache (N Sets, M Ways). The State column shows 
        what state any individual line is in at any current step and the entire row is highlighted 
        with a corresponding color for easier visuals:
    `;

    const cacheText = `
        The last two columns being Tag and Data simply hold the tag of the current address being held 
        to differentiate between multiple addresses that are assigned to the same cache line and the 
        data that is currently assigned to that address.
    `;

    const cacheStates = [
        '- Modified = Red',
        '- Shared = Yellow',
        '- Invalid = White',
        '- Exclusive = Green',
        '- Owned = Orange',
    ];

    const stackDescFirstText = `
        Next are the stacks which includes the Memory Stack and the Program stack. The Memory Stack shows 
        your current main memory with addresses spanning from 0x0000 to 0x001F. This  will give you a look 
        at how the memory changes as you write to caches and when write backs occur depending on which protocol 
        you are on.
    `;

    const stackDescSecondText = `
        The Program Stack is simply a display of your current program loaded in the system. This can customized 
        easily with the implemented editor which can be accessed by pressing the customize button below it on the 
        home page. The most recent instruction will also be highlighted to make it easier to keep track of where 
        your program is at.
    `;

    const eventLogText = `
        The Event Log will give you a more in-depth look at what each step of your program is doing to 
        the system. It will describe the cache affected, and what happens to them like whether they change
        states, read/write values, write-back to main memory, etc. For a better explanation for what each 
        event log statement means, have a look at the information page for the 'Event Log Statements' drop 
        down box.
    `;

    const metricsText = `
        The metrics table gives you an easy way to compare the four protocols side by side. It keeps 
        track of cache hits, cache misses, and write-backs as you step through your program and shows 
        which protocols have the highest value for each metric.
    `;

    const programGameText = `
        Now that have a better understanding of each key component of the simulation, let's give you a challenge with 
        them. Edit the program below so that the cache on the top matches the cache displayed below it. It doesn't 
        matter at which point in your program the caches match, just that you can get your cache to a specific state. 
        You can assume every address in main memory is set to 0 before starting, and that your cache has an ID of 0.
    `;

    const reminder = `
        (If you need a refresher on how addresses are split and assigned to cachelines have a look at the Cache Address 
        section of the information page)
    `

    const tutorialPage = document.getElementById('tutorial-page');
    if (!tutorialPage) return;

    tutorialPage.hidden = false;
    tutorialPage.replaceChildren();

    const title = document.createElement('h1');
    title.style.color = 'white';
    title.textContent = "Tutorial";

    const intro = document.createElement('p');
    intro.classList.add('tutorial-intro')
    intro.textContent = tutorialIntro;

    // Cache Section
    const cacheSection = document.createElement('div');
    cacheSection.classList.add('cacheSection');

    const cacheSectionLeft = document.createElement('div');
    cacheSectionLeft.classList.add('cacheSection-left');
    const cacheView = renderCache(0, tutorialCache);
    cacheView.classList.add('tutorial-cache');
    const cacheTitle = cacheView.querySelector('h1');
    if (cacheTitle) cacheTitle.textContent = 'Cache';
    cacheView.querySelector('button')?.parentElement?.remove();

    const cacheDescText = document.createElement('p');
    cacheDescText.classList.add('cache-desc-text');
    cacheDescText.textContent = cacheText;
    cacheSectionLeft.append(cacheView, cacheDescText);

    const cacheSectionRight = document.createElement('div');
    cacheSectionRight.classList.add('cacheSection-right');
    const cacheExplanationText = document.createElement('p');
    cacheExplanationText.classList.add('cache-explanation');
    cacheExplanationText.textContent = cacheExplanation;

    const cacheStateLegend = document.createElement('ul');
    cacheStateLegend.classList.add('cache-state-legend');
    for (const state of cacheStates) {
        const item = document.createElement('li');
        item.textContent = state;
        cacheStateLegend.append(item);
    }
    cacheSectionRight.append(cacheExplanationText, cacheStateLegend);

    cacheSection.append(cacheSectionLeft, cacheSectionRight);

    // Stacks Section
    const stackContainer = document.createElement('div');
    stackContainer.classList.add('tutorial-stacks');

    const stackDesc = document.createElement('div');
    stackDesc.classList.add('tutorial-stack-description');
    const stackDescFirst = document.createElement('p');
    stackDescFirst.textContent = stackDescFirstText;
    const stackDescSecond = document.createElement('p');
    stackDescSecond.textContent = stackDescSecondText;
    stackDesc.append(stackDescFirst, stackDescSecond);

    const actualStacks = document.createElement('div');
    actualStacks.classList.add('actualStacks');
    const memoryStack = document.createElement('section');
    memoryStack.classList.add('tutorial-stack-panel');
    const memoryTitle = document.createElement('h2');
    memoryTitle.textContent = 'Memory Stack';
    const memoryContent = document.createElement('div');
    memoryContent.classList.add('memory-stack-content');
    renderMemoryStack(memoryContent, tutorialMemory, context.memorySize, null);
    memoryStack.append(memoryTitle, memoryContent);

    const instructionStack = document.createElement('section');
    instructionStack.classList.add('tutorial-stack-panel');
    const instructionTitle = document.createElement('h2');
    instructionTitle.textContent = 'Program';
    const instructionContent = document.createElement('div');
    instructionContent.classList.add('instruction-stack-content');
    renderInstructionStack(instructionContent, context.program, null);
    instructionStack.append(instructionTitle, instructionContent);
    actualStacks.append(memoryStack, instructionStack);

    stackContainer.append(stackDesc, actualStacks);

    // Event Log and Metrics Table
    const eventMetricsContainer = document.createElement('div');
    eventMetricsContainer.classList.add('tutorial-eventMetrics');

    const eventSection = document.createElement('section');
    eventSection.classList.add('tutorial-event-section');
    const eventLogView = document.createElement('div');
    eventLogView.classList.add('tutorial-event-log');
    const eventLogContent = document.createElement('div');
    eventLogContent.classList.add('tutorial-event-content');
    renderEventLog(eventLogContent, createTutorialEventSystem(context));
    const eventLogDesc = document.createElement('p');
    eventLogDesc.textContent = eventLogText;
    eventLogView.append(eventLogContent);
    eventSection.append(eventLogView, eventLogDesc);

    const metricsSection = document.createElement('section');
    const metricsDesc = document.createElement('p');
    metricsDesc.classList.add('tutorial-metrics-description');
    metricsDesc.textContent = metricsText;
    const metricsTitle = document.createElement('h2');
    metricsTitle.classList.add('tutorial-metricsTitle');
    metricsTitle.textContent = 'Metrics';
    const metricsView = document.createElement('div');
    metricsView.classList.add('tutorial-metricsTable');
    const metricsContent = document.createElement('div');
    metricsContent.classList.add('tutorial-metricsContent');

    renderMetricsTable(metricsContent, context.systems);
    metricsView.append(metricsContent);

    const summaryContent = document.createElement('div');
    summaryContent.classList.add('tutorial-summaryContent');
    const summaryTitle = document.createElement('h2');
    summaryTitle.classList.add('tutorial-summaryTitle');
    summaryTitle.textContent = 'Summary';
    const summaryInfo = document.createElement('div');
    summaryInfo.classList.add('tutorial-summaryInfo');
    updateMetricsSummary(context.systems, summaryInfo);
    summaryContent.append(summaryTitle, summaryInfo);

    metricsSection.append(metricsDesc, metricsTitle, metricsView, summaryContent);
    eventMetricsContainer.append(eventSection, metricsSection);

    // Tutorial Program game activity
    const programGameIntro = document.createElement('p');
    programGameIntro.textContent = programGameText;
    programGameIntro.classList.add('tutorial-programGameIntro');

    const reminderText = document.createElement('p');
    reminderText.textContent = reminder;
    reminderText.classList.add('tutorial-reminder');

    const activitySection = document.createElement('div');
    activitySection.classList.add('tutorial-activity');

    const activityCaches = document.createElement('div');
    activityCaches.classList.add('tutorial-activityCaches')

    const yourCacheHost = document.createElement('div');
    const targetCacheHost = document.createElement('div');

    const createCacheView = (title: string, cache: SetAssociativeCache): HTMLElement => {
        const cacheView = renderCache(cache.cacheId, cache);
        cacheView.classList.add('tutorial-cache');
        const cacheTitle = cacheView.querySelector('h1');
        if (cacheTitle) cacheTitle.textContent = title;
        cacheView.querySelector('button')?.parentElement?.remove();
        return cacheView;
    };

    const renderYourCache = (): void => {
        yourCacheHost.replaceChildren(createCacheView('Your Cache', yourCache));
    };

    targetCacheHost.append(createCacheView('Target Cache', targetCache));
    renderYourCache();
    activityCaches.append(yourCacheHost, targetCacheHost);

    const activityInstructionSection = document.createElement('div');
    activityInstructionSection.classList.add('tutorial-activityInstruction');

    const activityInstructionStack = document.createElement('div');
    activityInstructionStack.classList.add('tutorial-stack-panel');
    const activityInstructionTitle = document.createElement('h2');
    activityInstructionTitle.textContent = 'Program';
    const activityInstructionContent = document.createElement('div');
    activityInstructionContent.classList.add('instruction-stack-content');
    renderInstructionStack(activityInstructionContent, yourProgram, yourSystem.pc);
    activityInstructionStack.append(activityInstructionTitle, activityInstructionContent);

    const customizeHost = document.createElement('div');
    customizeHost.classList.add('tutorial-activityCustomize');
    const customizeButton = document.createElement('button');
    customizeButton.classList.add('customizeProgram-button')
    customizeButton.dataset.action = 'customize';
    customizeButton.textContent = 'Customize Program';
    customizeHost.append(customizeButton);

    const activityControls = document.createElement('div');
    activityControls.classList.add('tutorial-activityControls');

    for (const [action, label] of [
        ['step', 'Step'],
        ['previous', 'Previous'],
        ['reset', 'Reset'],
    ] as const) {
        const button = document.createElement('button');
        button.dataset.action = action;
        button.textContent = label;
        activityControls.append(button);
    }

    const statusText = document.createElement('p');
    statusText.classList.add('tutorial-activityStatus');
    statusText.textContent = 'Good Luck!';

    const gamesSentence = document.createElement('p');
    gamesSentence.classList.add('tutorial-activityGamesSentence');
    gamesSentence.textContent = 'How about a harder challenge now? Try out more of these in the games page';
    gamesSentence.hidden = true;

    activityInstructionSection.append(
        activityInstructionStack,
        customizeHost,
        activityControls,
        statusText,
        gamesSentence,
    );
    
    activitySection.append(activityCaches, activityInstructionSection);

    let isEditing = false;
    const programEditor = new ProgramEditor(activityInstructionContent);

    const activityController = new SimulatorController(
        yourSystem,
        yourMemory,
        yourProgram.map((line) => line.instruction),
        new Map(),
        () => {
            renderYourCache();
            if (!isEditing) {
                renderInstructionStack(activityInstructionContent, yourProgram, yourSystem.pc);
            }

            const readsAddress0008 = yourProgram.some((line) =>
                line.valid &&
                line.instruction.type === 'R' &&
                line.instruction.address === 0x0008
            );
            const matchesTarget = readsAddress0008 && yourCache.sets.every((set, setIndex) =>
                set.every((line, wayIndex) =>
                    line.state === targetCache.sets[setIndex][wayIndex].state &&
                    line.tag === targetCache.sets[setIndex][wayIndex].tag
                )
            );
            statusText.textContent = matchesTarget ? 'Well Done!' : 'Good Luck!';
            gamesSentence.hidden = !matchesTarget;
        },
    );

    activityController.bind(activityInstructionSection, {
        customize: () => {
            if (!isEditing) {
                isEditing = true;
                programEditor.open(yourProgram);
                if (customizeButton) customizeButton.textContent = 'Confirm';
                return;
            }

            const result = parseProgram(programEditor.editor.value);
            if (!result.ok) {
                programEditor.showErrors(result.error, result.program);
                return;
            }

            yourProgram = result.program;
            activityController.setProgram(result.program.map((line) => line.instruction));
            isEditing = false;
            if (customizeButton) customizeButton.textContent = 'Customize Program';
            programEditor.close();
            renderInstructionStack(activityInstructionContent, yourProgram, yourSystem.pc);
        },
    });

    tutorialPage.append(
        title, 
        intro, 
        cacheSection, 
        stackContainer, 
        eventMetricsContainer, 
        programGameIntro, 
        reminderText,
        activitySection,
    );
}