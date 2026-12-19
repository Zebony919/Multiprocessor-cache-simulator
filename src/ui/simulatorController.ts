import { Memory } from '../logic/memory.ts';
import { type Op, type StepResult, System } from '../logic/system.ts';

export type SimulatorControlActions = {
    customize?: () => void;
};

export class SimulatorController {
    private program: Op[];
    private initialMemory: ReadonlyMap<number, number>;
    private onChange: () => void;

    constructor(
        private system: System,
        private memory: Memory,
        program: Op[],
        initialMemory: ReadonlyMap<number, number> = new Map(),
        onChange: () => void = () => {},
    ) {
        this.program = program;
        this.initialMemory = initialMemory;
        this.onChange = onChange;
        this.restore(false);
    }

    step(): StepResult | null {
        const result = this.system.step();
        if (result) this.system.addEventList(result.events);
        this.onChange();
        return result;
    }

    reset(): void {
        this.restore(false);
        this.onChange();
    }

    previous(): void {
        const stepsToReplay = Math.max(0, this.system.pc - 1);
        this.restore(false);

        for (let i = 0; i < stepsToReplay; i++) {
            const result = this.system.step();
            if (result) this.system.addEventList(result.events);
        }

        this.onChange();
    }

    setProgram(program: Op[]): void {
        this.program = program;
        this.restore(false);
        this.onChange();
    }

    getProgram(): Op[] {
        return this.program;
    }

    getSystem(): System {
        return this.system;
    }

    bind(root: ParentNode, actions: SimulatorControlActions = {}): () => void {
        const bindings: Array<[Element | null, () => void]> = [
            [root.querySelector('[data-action="step"]'), () => this.step()],
            [root.querySelector('[data-action="previous"]'), () => this.previous()],
            [root.querySelector('[data-action="reset"]'), () => this.reset()],
            [root.querySelector('[data-action="customize"]'), actions.customize ?? (() => {})],
        ];

        for (const [element, action] of bindings) {
            element?.addEventListener('click', action);
        }

        return () => {
            for (const [element, action] of bindings) {
                element?.removeEventListener('click', action);
            }
        };
    }

    private restore(notify: boolean): void {
        this.memory.clearMemory();
        for (const [address, value] of this.initialMemory) {
            this.memory.write(address, value);
        }

        this.system.clearCaches();
        this.system.clearEventList();
        this.system.load(this.program);
        if (notify) this.onChange();
    }
}
