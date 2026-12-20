import { Memory } from './memory.ts'
import { SetAssociativeCache, type State } from './cache.ts'
import { type BusMsg, type ProtocolType, onProcess, onSnoop } from './protocols.ts';

export type Op =
      { cacheId: number, type: 'R', address: number }
    | { cacheId: number, type: 'W', address: number, value: number };

export type StepResult = {
    op: Op,
    value ?: number | null,
    hit: boolean,
    events: Event[];
}

export type Event =
    { type: 'bus'; cpu: number; address: number; message: Exclude<BusMsg, 'None'> }
  | { type: 'stateChange'; cpu: number; address: number; from: State; to: State }
  | { type: 'flush'; cpu: number; address: number }
  | { type: 'memoryWrite'; address: number; value: number }
  | { type: 'fill'; cpu: number; address: number; source: 'memory' | number };

export class System {
    pc = 0;
    allEvents: Event[][] = [];
    protocolType;
    
    private mainMemory: Memory;
    private caches: SetAssociativeCache[];
    private program: Op[] = [];

    private hits = 0;
    private misses = 0;
    private writeBacks = 0;

    constructor(numCaches: number, memory: Memory, protocol: ProtocolType) {
        this.mainMemory = memory;
        this.protocolType = protocol;

        this.caches = Array.from({ length: numCaches}, 
            (_, i) => new SetAssociativeCache(i, this.mainMemory, 4, 2, 2)
        )
    }

    private validateAddress(address: number): void {
        if (!Number.isInteger(address) || address < 0) {
            throw new RangeError("Address must be a positive integer!")
        }
    }

    private reorderID(): void {
        for (let i = 0; i < this.caches.length; i++) {
            this.caches[i].cacheId = i;
        }
    }

    // Finds the missed data in either another cache or memory as last resort
    private fetchBlock(address: number, cacheId: number): { block: number[]; source: 'memory' | number } {
        for (let i = 0; i < this.caches.length; i++) {
            if (i == cacheId) continue;

            const line = this.caches[i].fetchLineAddress(address);
            if (line) return { block: line.data, source: i };
        }

        const { blockSize } = this.caches[cacheId];
        const base = Math.floor(address / blockSize) * blockSize;
        return {
            block: Array.from({ length: blockSize }, (_, i) => this.mainMemory.read(base + i)),
            source: 'memory',
        };
    }

    private sharedByOthers(address: number, cacheRequester: number): boolean {
        for (let i = 0; i < this.caches.length; i++) {
            if (i == cacheRequester) continue;

            const foundLine = this.caches[i].fetchLineAddress(address);

            if (foundLine) {
                if (foundLine.state == 'M' || foundLine.state == 'O' ||
                    foundLine.state == 'E' || foundLine.state == 'S') {
                    return true;
                }
            }
        }

        return false;
    }

    // Update every version of an address in each cache
    private broadcast(msg: BusMsg, address: number, cacheRequester: number, results: StepResult): void {
        for (let i = 0; i < this.caches.length; i++) {
            if (i == cacheRequester) continue;

            const cache = this.caches[i];
            const state = cache.getState(address);
            const { next, writeBack } = onSnoop(state, msg, this.protocolType);

            if (writeBack) {
                const blockBase = Math.floor(address / cache.blockSize) * cache.blockSize;
                const line = cache.fetchLineAddress(address);
                if (!line) throw new Error(`Cache ${cache.cacheId} cannot write back an absent line`);

                results.events.push({
                    type: 'flush',
                    cpu: cache.cacheId,
                    address: blockBase,
                });

                for (let offset = 0; offset < line.data.length; offset++) {
                    const memoryAddress = blockBase + offset;
                    const value = line.data[offset];
                    this.mainMemory.write(memoryAddress, value);
                    results.events.push({
                        type: 'memoryWrite',
                        address: memoryAddress,
                        value,
                    });
                }

                this.writeBacks++;
            }

            if (state !== next) {
                results.events.push({
                    type: 'stateChange',
                    cpu: cache.cacheId,
                    address,
                    from: state,
                    to: next,
                });
            }

            cache.setState(address, next);
        }
    }

    private execute(instruction: Op): StepResult {
        const results: StepResult = {
            op: instruction,
            hit: false,
            events: [],
        }

        const cache = this.caches[instruction.cacheId];
        const hit = cache.fetchLineAddress(instruction.address) != null;
        const state = this.caches[instruction.cacheId].getState(instruction.address);

        const shared = this.sharedByOthers(instruction.address, instruction.cacheId);
        const { busMsg, next } = onProcess(state, instruction.type, this.protocolType, shared);

        if (busMsg != 'None') {
            results.events.push({
                type: 'bus',
                cpu: instruction.cacheId,
                address: instruction.address,
                message: busMsg,
            });
            this.broadcast(busMsg, instruction.address, instruction.cacheId, results);
        }

        if (!hit) {
            const { block, source } = this.fetchBlock(instruction.address, instruction.cacheId);
            cache.install(instruction.address, block);

            results.events.push({
                type: 'fill',
                cpu: instruction.cacheId,
                address: instruction.address,
                source,
            });

            this.misses++;
        } else {
            this.hits++;
        }

        const value = instruction.type == 'R'
            ? cache.read(instruction.address).value
            : cache.write(instruction.address, instruction.value).value;

        results.value = value;
        results.hit = hit;

        cache.setState(instruction.address, next);
        results.events.push({
            type: 'stateChange',
            cpu: instruction.cacheId,
            address: instruction.address,
            from: state,
            to: next,
        });
        return results;
    }

    public writeToMemory(address: number, value: number): void {
        this.mainMemory.write(address, value);
    }

    public getMetrics(): { hits: number, misses: number, writeBacks: number } {
        return { hits: this.hits, misses: this.misses, writeBacks: this.writeBacks };
    }

    public step(): StepResult | null {
        if (this.pc >= this.program.length) return null;

        return this.execute(this.program[this.pc++]);
    }

    public load(program: Op[]): void {
        for (let i = 0; i < program.length; i++) {
            this.validateAddress(program[i].address);
        }

        this.program = program;
        this.pc = 0;
    }

    public fetchCache(id: number): SetAssociativeCache {
        return this.caches[id];
    }

    public addCache(cache: SetAssociativeCache): void {
        this.caches[this.caches.length] = cache;
        this.reorderID();
    }

    public removeCache(id: number): void {
        const cacheIndex = this.caches.findIndex((cache) => cache.cacheId === id);
        if (cacheIndex === -1) return;

        this.caches.splice(cacheIndex, 1);
        this.reorderID();
    }

    public clearCaches(): void {
        for (let i = 0; i < this.caches.length; i++) {
            this.caches[i].clearCache();
        }

        this.hits = 0;
        this.misses = 0;
        this.writeBacks = 0;
    }

    public getNumCaches(): number {
        return this.caches.length;
    }

    public addEventList(event: Event[]): void {
        this.allEvents[this.allEvents.length] = event;
    }

    public removeEventList(index: number): void {
        this.allEvents.splice(index, 1);
    }

    public clearEventList(): void {
        this.allEvents = [];
    }

    public changeProtocol(protocol: ProtocolType): void {
        this.protocolType = protocol;
    }
}