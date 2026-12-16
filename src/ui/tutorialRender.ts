import { SetAssociativeCache } from '../logic/cache.ts';
import { Memory } from '../logic/memory.ts';
import { memorySize, program } from '../main.ts';
import { renderCache, renderInstructionStack, renderMemoryStack } from './renders.ts';

const tutorialMemory = new Memory();
const tutorialCache = new SetAssociativeCache(0, tutorialMemory, 4, 2, 2);

const tutorialIntro = `
    The main goal of this simulation is to make it easier to learn coherence protocols, 
    more specifically MSI/MESI/MOSI/MOESI, and how caches talk to each other in real time 
    based on some program containing local reads and writes. This page will take you 
    through the main components and features of the simulation and how to use them.
`;

const cacheText = `
    We'll start with the most important component being the cache itself. It is divided 
    into a table with the columns Set/Way, State, Tag, and Data. The Set/Way column shows 
    which line belongs to which with the amounts of Sets and Ways being modifiable with the 
    edit button which can be seen in the home page. This makes it easy to create the 
    different types of cache's like a direct-mapped cache (One Set, N Ways), fully-associative  
    cache (N Sets, 1 Way), or a set-associative cache (N Sets, M Ways). The State column shows 
    what state any individual line is in at any current step and the entire row is highlighted 
    with a corresponding color for easier visuals:
`;

const cacheExplanation = `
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

export function renderTutorial(): void {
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
    const cacheDesc = document.createElement('div');
    cacheDesc.classList.add('cacheDesc');

    const cacheDescText = document.createElement('p');
    cacheDescText.classList.add('cache-desc-text');
    cacheDescText.textContent = cacheText;

    const cacheView = renderCache(0, tutorialCache);
    cacheView.classList.add('tutorial-cache');
    const cacheTitle = cacheView.querySelector('h1');
    if (cacheTitle) cacheTitle.textContent = 'Cache';
    cacheView.querySelector('button')?.parentElement?.remove();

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

    const cacheDescription = document.createElement('div');
    cacheDescription.classList.add('cache-description');
    cacheDescription.append(cacheDescText, cacheStateLegend);

    cacheDesc.append(cacheView, cacheDescription, cacheExplanationText);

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

    const memoryStack = document.createElement('section');
    memoryStack.classList.add('tutorial-stack-panel');
    const memoryTitle = document.createElement('h2');
    memoryTitle.textContent = 'Memory Stack';
    const memoryContent = document.createElement('div');
    memoryContent.classList.add('memory-stack-content');
    renderMemoryStack(memoryContent, tutorialMemory, memorySize, null);
    memoryStack.append(memoryTitle, memoryContent);

    const instructionStack = document.createElement('section');
    instructionStack.classList.add('tutorial-stack-panel');
    const instructionTitle = document.createElement('h2');
    instructionTitle.textContent = 'Program';
    const instructionContent = document.createElement('div');
    instructionContent.classList.add('instruction-stack-content');
    renderInstructionStack(instructionContent, program, null);
    instructionStack.append(instructionTitle, instructionContent);

    stackContainer.append(stackDesc, memoryStack, instructionStack);

    tutorialPage.append(title, intro, cacheDesc, stackContainer);
}