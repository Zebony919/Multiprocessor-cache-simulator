const commonTerminologyText = `
Local Read: Reading some address's data from a cache.
Eg: The instruction 'R 0 0x0000' can be translated to a Local Read from Cache 0 at address 0x0000.

Local Write: Writing/Modifying some data block within a cache
Eg: The instruction 'W 0 0x0000 10' can be translated to a Local Write to Cache 0 at address 0x0000.

Snoop Read: A cache seeing a Read signal on the Bus indicating another cache has executed a Local Read

Snoop Write: A cache seeing a Write signal on the Bus indicating another cache has executed a Local Write 

Clean Data: Some block of data in a cache AND matches the version in main memory.

Dirty Data: Some block of data in a cache AND doesn't match the version in main memory.

Cache Hit: A local read/write was run, and the data was already in the cache.

Cache Miss: A local read/write was run, and the data wasn't in the cache, meaning it must now come from either another cache or main memory.

Write-back: A cache writes its current data for some address back to main memory (usually on eviction of the cache line).

`;

export function renderInformation(): void {
    const informationPage = document.getElementById('information-page');
    if (!informationPage) return;

    informationPage.hidden = false;
    informationPage.replaceChildren();

    const pageTitle = document.createElement('h1');
    pageTitle.style.color = 'white';
    pageTitle.textContent = "Information";

    const mainContainer = document.createElement('div');
    mainContainer.classList.add('dropdown-container');

    // Terminology
    const terminology = document.createElement('details');
    terminology.classList.add('dropdown');

    const terminologyTitle = document.createElement('summary');
    terminologyTitle.textContent = 'Common Terminology: ';

    const terminologyContent = document.createElement('div');
    terminologyContent.textContent = 'Example Information';

    // Event Log Statements
    const eventStatements = document.createElement('details');
    eventStatements.classList.add('dropdown');

    const eventTitle = document.createElement('summary');
    eventTitle.textContent = 'Event Log Statements: ';

    const eventContent = document.createElement('div');
    eventContent.textContent = 'Example Information';

    // Bus
    const bus = document.createElement('details');
    bus.classList.add('dropdown');

    const busTitle = document.createElement('summary');
    busTitle.textContent = 'Bus: ';

    const busContent = document.createElement('div');
    busContent.textContent = 'Example Information';

    // Coherence Protocols
    const coherenceProtocols = document.createElement('details');
    coherenceProtocols.classList.add('dropdown');

    const coherenceTitle = document.createElement('summary');
    coherenceTitle.textContent = 'Coherence Protocols: ';

    const coherenceContent = document.createElement('div');
    coherenceContent.textContent = 'Example Information';

    // States
    const states = document.createElement('details');
    states.classList.add('dropdown');

    const stateTitle = document.createElement('summary');
    stateTitle.textContent = 'States: ';

    const stateContent = document.createElement('div');
    stateContent.textContent = 'Example Information';


    terminology.append(terminologyTitle, terminologyContent);
    eventStatements.append(eventTitle, eventContent);
    bus.append(busTitle, busContent);
    coherenceProtocols.append(coherenceTitle, coherenceContent);
    states.append(stateTitle, stateContent);

    mainContainer.append(terminology, eventStatements, bus, coherenceProtocols, states);
    informationPage.append(pageTitle, mainContainer);
}