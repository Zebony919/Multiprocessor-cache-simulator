function createTextWithLabel(stateLabel: boolean, container: HTMLElement, labelInput: string, text: string): void {
    const textContainer = document.createElement('p');
    const label = document.createElement('strong');

    label.textContent = labelInput;
    if (stateLabel) {
        label.style.fontSize = '20px';
    };

    textContainer.append(
        label,
        document.createTextNode(text),
    );

    container.append(textContainer);
};

function createListWithLabel(container: HTMLElement, eventLogInput: string, desc: string[]): void {
    const textContainer = document.createElement('div');
    const label = document.createElement('strong');
    const description = document.createElement('div');
    description.style.paddingLeft = '10px';

    label.textContent = eventLogInput;

    for (let i = 0; i < desc.length; i++) {
        const descElement = document.createElement('p');
        descElement.textContent = desc[i];
        description.appendChild(descElement);
    }

    textContainer.append(label, description);
    container.append(textContainer);
};

function breakLine(container: HTMLElement): void {
    const breakGap = document.createElement('br');
    container.append(breakGap);
}

const busText = `
    The Bus in a multi-processor system is the link between all these caches and main memory. 
    They allow for communication between caches that help ensure all cache lines are in a state 
    that only allows for valid data to be provided. Reads, Writes, and State Upgrades are sent 
    to the bus, which allows caches to update their cache line states accordingly. Such cases 
    include their data being out of date due to another cache performing a Local Write or their 
    data no longer being the only one up to date due to another cache performing a Local Read. 
`;

const coherenceText = `
    Almost all processors have their own built-in cache, and so when a computer has multiple processors, 
    we need something to ensure every cache can interact with each other and know just enough to always 
    provide valid data. We can achieve this with coherence protocols, which are a set of states where each 
    line in a cache is always in one of these states. The following are the protocols this simulation covers, 
    where the letters stand for the states in the protocol: 
`;

const modifiedText = `
    Represents a cache line that currently is the only one that has the most up-to-date value in the entire 
    computer AND is dirty. Only one line between all the caches can be in this state and has some unique behavior 
    depending on which protocol is active.
`;

const sharedText = `
    Represents a cache line that is clean or owned elsewhere, where a copy may exist in several caches. It can be read 
    by other caches but must notify others before writing. There can be many lines in the Shared state at once.
`;

const invalidText = `
    Represents a cache line that has data that is stale or absent and so must be fetched again if a local read/write is called 
    on this cache and address. This is most likely due to another cache modifying the same address, and so that cache has the 
    most up-to-date data instead.
`;

const exclusiveText = `
    Represents a cache line that is currently the only one with some data AND is clean, meaning both the cache line and main memory 
    are up to date. Adding this state means the cache doesn't need to send a Write signal to the bus on a local write since no 
    other cache is holding this data and so won't be affected.
`;

const ownedText = `
    Represents a cache line that is the supplier of data, meaning the data is Shared and Dirty (no immediate write-back). The most 
    likely case of a cache line going into this state is if it was previously in the Modified state and was the only one with the 
    most up-to-date version of some data, and then Snoops a Read from another cache. From there, it can now be the one that supplies 
    the data to the cache that sent the Read signal. The benefit of having this state is that we only need to Write Back when the 
    Owned cache line is evicted instead of on every Snoop Read/Write for a cache line in the Modified State.
`;

const cacheAddressText1 = `
    Every address is split into three parts first, which are Offset, Index, and Tag. These parts are assigned a number of bits each depending 
    on the dimensions of the cache they are used on where Offset = log2(blockSize), Index = log2(SetSize), Tag = Remaining bits = (Total Bits - 
    OffsetBits - IndexBits).
`;

const cacheAddressText2 = `
    So, for example, if we have a cache with two sets and a blockSize of four, Offset will be given 2 bits, Index will be given 1 bit, and Tag 
    will be given the remaining 13 bits where they each grab the rightmost bits in order. For an address, say 0x0004, it would be split up like 
    so: Offset = 00, Index = 1, Tag = 0 since 0x0004 is 0...0 0100 in bits. This is equivalent to saying the address 0x0004 is assigned to position Set 1 at block 0 in the cache with 
    a tag of 0 to differentiate it from any other addresses assigned to this cache line too. Here are some more examples of addresses being split 
    with the same cache dimensions to help with enforcing how they are split.
`;

const cacheAddressText3 = `
    It’s also sometimes easier to expand the hexadecimal format of the address into bits to see exactly where they are split. For example, 0x0010 
    has the tag 2 because when splitting the address bit pattern 0000 0000 0001 0000, we see the offset takes the rightmost two bits, the index takes 
    the next rightmost 1 bit, leaving the tag with 0 0000 0000 0010, giving the value 2.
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

    // Keyboard Controls
    const controls = document.createElement('details');
    controls.classList.add('dropdown');

    const controlsTitle = document.createElement('summary');
    controlsTitle.classList.add('dropdown-title');
    controlsTitle.textContent = 'Keyboard Controls';

    const controlsContent = document.createElement('div');
    controlsContent.classList.add('dropdown-content');

    createTextWithLabel(
        false,
        controlsContent,
        'Right Arrow (->): ',
        'Go to next instruction in program' 
    );

    createTextWithLabel(
        false,
        controlsContent,
        'Left Arrow (<-): ',
        'Go to previous instruction in program' 
    );

    createTextWithLabel(
        false,
        controlsContent,
        '1: ',
        'Switch coherence protocol to MSI' 
    );

    createTextWithLabel(
        false,
        controlsContent,
        '2: ',
        'Switch coherence protocol to MESI' 
    );

    createTextWithLabel(
        false,
        controlsContent,
        '3: ',
        'Switch coherence protocol to MOSI' 
    );

    createTextWithLabel(
        false,
        controlsContent,
        '4: ',
        'Switch coherence protocol to MOESI' 
    );

    createTextWithLabel(
        false,
        controlsContent,
        'C: ',
        'Customize/Confirm Program' 
    );

    createTextWithLabel(
        false,
        controlsContent,
        'R: ',
        'Reset Simulator' 
    );

    // Terminology
    const terminology = document.createElement('details');
    terminology.classList.add('dropdown');

    const terminologyTitle = document.createElement('summary');
    terminologyTitle.classList.add('dropdown-title')
    terminologyTitle.textContent = 'Common Terminology: ';

    const terminologyContent = document.createElement('div');
    terminologyContent.classList.add('dropdown-content');

    createTextWithLabel(
        false,
        terminologyContent, 
        'Local Read: ', 
        `Reading some address's data from a cache.
         Eg: The instruction 'R 0 0x0000' can be translated to a Local Read from Cache 0 at address 0x0000.`
    );

    createTextWithLabel(
        false,
        terminologyContent, 
        'Local Write: ', 
        `Writing/Modifying some data block within a cache.
         Eg: The instruction 'W 0 0x0000 10' can be translated to a Local Write to Cache 0 at address 0x0000 with value 10.`
    );

    createTextWithLabel(
        false,
        terminologyContent, 
        'Snoop Read: ', 
        `A cache seeing a Read signal on the Bus indicating another cache has executed a Local Read`
    );

    createTextWithLabel(
        false,
        terminologyContent, 
        'Snoop Write: ', 
        `A cache seeing a Write signal on the Bus indicating another cache has executed a Local Write.`
    );

    createTextWithLabel(
        false,
        terminologyContent, 
        'Clean Data: ', 
        `Some block of data in a cache AND matches the version in main memory.`
    );

    createTextWithLabel(
        false,
        terminologyContent, 
        'Dirty Data: ', 
        `Some block of data in a cache AND doesn't match the version in main memory.`
    );

    createTextWithLabel(
        false,
        terminologyContent, 
        'Cache Hit: ', 
        `A local read/write was run, and the data was already in the cache.`
    );

    createTextWithLabel(
        false,
        terminologyContent, 
        'Cache Miss: ', 
        `A local read/write was run, and the data wasn't in the cache, meaning it must now come from either another cache or main memory.`
    );

    createTextWithLabel(
        false,
        terminologyContent, 
        'Write Back: ', 
        `A cache writes its current data for some address back to main memory (usually on eviction of the cache line).`
    );

    // Event Log Statements
    const eventStatements = document.createElement('details');
    eventStatements.classList.add('dropdown');

    const eventTitle = document.createElement('summary');
    eventTitle.classList.add('dropdown-title');
    eventTitle.textContent = 'Event Log Statements: ';

    const eventContent = document.createElement('div');
    eventContent.classList.add('dropdown-content');

    createListWithLabel(
        eventContent, 
        'Cache X broadcasts BusMsg for Address',
        [
            '- A cache has requested a read/write request or has changed its state and sent this information to the bus for other caches to know.'
        ]
    )

    createListWithLabel(
        eventContent, 
        'Cache X State Y -> Z at Address',
        [
            '- Stating that Cache X has moved the cache line at the specified Address from State Y to State Z.'
        ]
    )

    createListWithLabel(
        eventContent, 
        'Cache X writes back the block at Address',
        [
            '- Stating that Cache X has written its current value at the specified Address back to main memory.'
        ]
    )
    
    createListWithLabel(
        eventContent, 
        'Memory Address <- Value',
        [
            `- Stating that Value has been written to main memory at Address. This will always follow a write-back 
            statement, but also shows the values of the whole line and not just the address like for the write-back statement.`
        ]
    )

    // Bus
    const bus = document.createElement('details');
    bus.classList.add('dropdown');

    const busTitle = document.createElement('summary');
    busTitle.classList.add('dropdown-title');
    busTitle.textContent = 'Bus: ';

    const busContent = document.createElement('div');
    busContent.textContent = busText;

    // Coherence Protocols
    const coherenceProtocols = document.createElement('details');
    coherenceProtocols.classList.add('dropdown');

    const coherenceTitle = document.createElement('summary');
    coherenceTitle.classList.add('dropdown-title');
    coherenceTitle.textContent = 'Coherence Protocols: ';

    const coherenceContent = document.createElement('div');
    coherenceContent.classList.add('dropdown-content');
    coherenceContent.textContent = coherenceText;

    createTextWithLabel(false, coherenceContent, 'MSI: ', 'Modified, Shared, Invalid');
    createTextWithLabel(false, coherenceContent, 'MESI: ', 'Modified, Exclusive, Shared, Invalid');
    createTextWithLabel(false, coherenceContent, 'MOSI: ', 'Modified, Owned, Shared, Invalid');
    createTextWithLabel(false, coherenceContent, 'MOESI: ', 'Modified, Owned, Exclusive, Shared, Invalid');

    // States
    const states = document.createElement('details');
    states.classList.add('dropdown');

    const stateTitle = document.createElement('summary');
    stateTitle.classList.add('dropdown-title');
    stateTitle.textContent = 'States: ';

    const stateContent = document.createElement('div');
    stateContent.classList.add('dropdown-content');
    
    createTextWithLabel(true, stateContent, 'Modified: ', modifiedText);
    createTextWithLabel(false, stateContent, '', 'Quick Definition: Only copy AND dirty.');
    createTextWithLabel(false, stateContent, '', 'Here is the behavior of the Modified state in different protocols.');
    createListWithLabel(
        stateContent,
        'In MSI: ',
        [
         `- Local Read/Write => Stays in Modified state`,
         `- Snoop Read => Supplies data to requester, writes back to main memory, and moves to Shared state`,
         `- Snoop Write =>  Supplies data to the requester,  writes back to main memory, and moves to Invalid State`
        ]
    )
    createListWithLabel(
        stateContent,
        'In MESI: ',
        [
         `- Everything in MSI`
        ]
    )
    createListWithLabel(
        stateContent,
        'In MOSI: ',
        [
         `- Everything in MSI except Snoop Read AND Snoop Write`,
         `- Snoop Read => Supplies data to the requester and moves to Owned State`,
         `- Snoop Write => Supplies data to the requester and moves to Invalid State`
        ]
    )
    createListWithLabel(
        stateContent,
        'In MOESI: ',
        [
         `- Everything above`
        ]
    )

    breakLine(stateContent);
    createTextWithLabel(true, stateContent, 'Shared: ', sharedText);
    createTextWithLabel(false, stateContent, '', 'Quick Definition: Possibly clean/dirty, possibly multiple copies of data.');
    createTextWithLabel(false, stateContent, '', 'Here is the behavior of the Shared state in different protocols.');
    createListWithLabel(
        stateContent,
        'In MSI: ',
        [
         `- Local Read/Snoop Read => Stays in Shared State`,
         `- Local Write => Send Invalid signal on Bus and move to Modified State`,
         `- Snoop Write => Move to Invalid State`
        ]
    )
    createListWithLabel(
        stateContent,
        'In MESI: ',
        [
         `- Everything in MSI`
        ]
    )
    createListWithLabel(
        stateContent,
        'In MOSI: ',
        [
         `- Everything in MSI`
        ]
    )
    createListWithLabel(
        stateContent,
        'In MOESI: ',
        [
         `- Everything in MSI`
        ]
    )

    breakLine(stateContent);
    createTextWithLabel(true, stateContent, 'Invalid: ', invalidText);
    createTextWithLabel(false, stateContent, '', 'Quick Definition: No usable data.');
    createTextWithLabel(false, stateContent, '', 'Here is the behavior of the Invalid state in different protocols.');
    createListWithLabel(
        stateContent,
        'In MSI: ',
        [
         `- Snoop Read/Write => Stay in Invalid State`,
         `- Local Read => Send Read signal on Bus and move to Shared State`,
         `- Local Write => Send Write signal on Bus and move to Modified State`
        ]
    )
    createListWithLabel(
        stateContent,
        'In MESI: ',
        [
         `- Everything in MSI except Local Read`,
         `- Local Read => If the cache is met with 
            no data from the read request, then no other 
            cache has the data, and it can safely move 
            to the Exclusive State; otherwise, follow MSI logic.`
        ]
    )
    createListWithLabel(
        stateContent,
        'In MOSI: ',
        [
         `- Everything in MSI`
        ]
    )
    createListWithLabel(
        stateContent,
        'In MOESI: ',
        [
         `- Everything in MESI`
        ]
    )

    breakLine(stateContent);
    createTextWithLabel(true, stateContent, 'Exclusive: ', exclusiveText);
    createTextWithLabel(false, stateContent, '', 'Quick Definition: Only copy AND clean.');
    createTextWithLabel(false, stateContent, '', 'Here is the behavior of the Exclusive state in different protocols.');
    createListWithLabel(
        stateContent,
        'In MSI: ',
        [
         `- N/A`
        ]
    )
    createListWithLabel(
        stateContent,
        'In MESI: ',
        [
         `- Local Read => Stay in Exclusive State`,
         `- Local Write => Move to Modified State`,
         `- Snoop Read => Move to Shared State`,
         `- Snoop Write => Move to Invalid State`,
        ]
    )
    createListWithLabel(
        stateContent,
        'In MOSI: ',
        [
         `- N/A`
        ]
    )
    createListWithLabel(
        stateContent,
        'In MOESI: ',
        [
         `- Everything in MESI`
        ]
    )

    breakLine(stateContent);
    createTextWithLabel(true, stateContent, 'Owned: ', ownedText);
    createTextWithLabel(false, stateContent, '', 'Quick Definition: Dirty AND possibly shared.');
    createTextWithLabel(false, stateContent, '', 'Here is the behavior of the Owned state in different protocols.');
    createListWithLabel(
        stateContent,
        'In MSI: ',
        [
         `- N/A`
        ]
    )
    createListWithLabel(
        stateContent,
        'In MESI: ',
        [
         `- N/A`
        ]
    )
    createListWithLabel(
        stateContent,
        'In MOSI: ',
        [
         `- Local Read/Snoop Read => Stay in Owned State`,
         `- Local Write => Send Invalid Signal to Bus and move to Modified State`,
         `- Snoop Write/Snoop Upgrade => Move to Invalid State`,
        ]
    )
    createListWithLabel(
        stateContent,
        'In MOESI: ',
        [
         `- Everything in MOSI`
        ]
    )

    createTextWithLabel(true, stateContent, '', '(Plan to add a table of the states described here, and their behavior in each protocol to make it easier to visualize and understand)');

    // Cache Addresses
    const cacheAddress = document.createElement('details');
    cacheAddress.classList.add('dropdown');

    const cacheAddressTitle = document.createElement('summary');
    cacheAddressTitle.classList.add('dropdown-title');
    cacheAddressTitle.textContent = 'Cache Address'

    const cacheAddressContent = document.createElement('div');

    createTextWithLabel(false, cacheAddressContent, '', cacheAddressText1);
    breakLine(cacheAddressContent);
    createTextWithLabel(false, cacheAddressContent, '', cacheAddressText2);
    breakLine(cacheAddressContent);

    createListWithLabel(
        cacheAddressContent,
        'Addresses: ',
        [
            '0x0000 => Offset = 00, Index = 0, Tag = 0',
            '0x0010 => Offset = 00, Index = 0, Tag = 2',
            '0x0100 => Offset = 00, Index = 0, Tag = 32',
            '0x1000 => Offset = 00, Index = 0, Tag = 512',
            '0x0111 => Offset = 01, Index = 0, Tag = 34',
            '0x0343 => Offset = 11, Index = 0, Tag = 104',
        ]
    );

    breakLine(cacheAddressContent);
    createTextWithLabel(false, cacheAddressContent, '', cacheAddressText3);

    controls.append(controlsTitle, controlsContent);
    terminology.append(terminologyTitle, terminologyContent);
    eventStatements.append(eventTitle, eventContent);
    bus.append(busTitle, busContent);
    coherenceProtocols.append(coherenceTitle, coherenceContent);
    states.append(stateTitle, stateContent);
    cacheAddress.append(cacheAddressTitle, cacheAddressContent);

    mainContainer.append(controls, terminology, eventStatements, bus, coherenceProtocols, states, cacheAddress);
    mainContainer.style.margin = '50px';
    informationPage.append(pageTitle, mainContainer);
}