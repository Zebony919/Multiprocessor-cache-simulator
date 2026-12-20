import { type Page } from '../main.ts';
import { Memory } from '../logic/memory.ts';
import { System } from '../logic/system.ts';
import { type Line } from '../logic/programParser.ts';

export interface RenderContext {
    memorySize: number,
    memory: Memory,
    systems: System[],
    program: Line[],
};

export interface formDependencies {
    context: RenderContext,
    rerender: () => void,
    reset: () => void,
};

export interface ControlsDependencies {
    context: RenderContext;
    showPage: (page: 'home' | 'information' | 'tutorial' | 'games') => void;
    getActivePage: () => Page | undefined;
    updateProgram: (program: Line[]) => void;
    rerender: () => void;
    reset: () => void;
};