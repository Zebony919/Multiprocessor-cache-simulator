import { type RenderContext } from '../ui/types.ts';
import { type Op, System } from './system.ts';

export type Line = {
    valid: boolean;
    instruction: Op;
    lineNumber?: number;
};

export type errorLine = {
    index: number;
    errors: string[];
};

let dependencies: RenderContext;
export function initializeProgramParser(context: RenderContext): void {
    dependencies = context;
};

function isIntegerString(value: string): boolean {
  // Optional leading minus sign, followed by one or more digits
  return /^-?\d+$/.test(value.trim());
};

export function parseProgram(program: string): { ok: boolean, error: errorLine[], program: Line[] } {
    let newProgram: Line[] = [];
    const errorLines: errorLine[] = [];
    const lines = program.split(/\r?\n/);

    for (const [index, rawLine] of lines.entries()) {
        const line = rawLine.trim();
        if (!line) continue;

        // Parser Logic
        let newLine: Line;
        let value: string = "0";
        const lineErrors: string[] = [];
        const variable = line.split(/\s+/);

        const type = variable[0];
        const expectedCount = type === 'R' ? 3 : type === 'W' ? 4 : 0;
        if (expectedCount === 0 || variable.length !== expectedCount) {
            lineErrors.push("Invalid Format");
        }

        const numCaches = dependencies.systems[0].getNumCaches();
        const cacheId = Number(variable[1]);
        if (!Number.isInteger(cacheId) || cacheId < 0 || cacheId >= numCaches) {
            lineErrors.push("CacheId must be for one of the existing caches");
        }

        const address = Number(variable[2]);
        if (!Number.isInteger(address) || address < 0 || address >= dependencies.memorySize) {
            lineErrors.push("Address out of bounds (Must be between 0x0000 to 0x1000)");
        }

        if (type == 'W') {
            value = variable[3] ?? "";

            if (value == "") {
                lineErrors.push("Write instructions must have a value");
            } else if (!isIntegerString(value)) {
                lineErrors.push("Written values must be Integers");
            }
        }

        if (lineErrors.length > 0) {
            errorLines.push({ index, errors: lineErrors });
        }

        if (type == 'R') {
            newLine = { valid: lineErrors.length === 0, lineNumber: index + 1, instruction: { cacheId: cacheId, type: 'R', address: address }}
        } else {
            newLine = { valid: lineErrors.length === 0, lineNumber: index + 1, instruction: { cacheId: cacheId, type: 'W', address: address, value: Number(value) }}
        }

        newProgram.push(newLine);
    }

    return { ok: errorLines.length === 0, error: errorLines, program: newProgram };
}