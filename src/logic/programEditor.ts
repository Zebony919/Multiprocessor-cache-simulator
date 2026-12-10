import { type Op } from './system.ts';
import { numCaches } from '../ui/formBuilder.ts';

export type Line = {
    valid: boolean;
    instruction: Op;
    lineNumber?: number;
}

function isIntegerString(value: string): boolean {
  // Optional leading minus sign, followed by one or more digits
  return /^-?\d+$/.test(value.trim());
}

export function parseProgram(program: string): { ok: boolean, error: string[], program: Line[] } {
    let newProgram: Line[] = [];
    const errors: string[] = [];
    const lines = program.split(/\r?\n/);

    for (const [index, rawLine] of lines.entries()) {
        const line = rawLine.trim();
        if (!line) continue;

        // Parser Logic
        let newLine: Line;
        let value: string = "0";
        let validLine = true;
        const variable = line.split(/\s+/);

        const type = variable[0];
        const expectedCount = type === 'R' ? 3 : type === 'W' ? 4 : 0;
        if (expectedCount === 0 || variable.length !== expectedCount) {
            const message = "Use R <cacheId> <address> or W <cacheId> <address> <value>";
            if (!errors.includes(message)) errors.push(message);
            validLine = false;
        }

        const cacheId = Number(variable[1]);
        if (!Number.isInteger(cacheId) || cacheId < 0 || cacheId >= numCaches) {
            const message = "CacheId must be for one of the existing caches";
            if (!errors.includes(message)) errors.push(message);
            validLine = false;
        }

        const address = Number(variable[2]);
        if (!Number.isInteger(address) || address < 0 || address > 0xFF) {
            const message = "Address out of bounds";
            if (!errors.includes(message)) errors.push(message);
            validLine = false;
        }

        if (variable[0] == 'W') {
            value = variable[3] ?? "";

            if (!isIntegerString(value)) {
                const message = "Written values must be Integers";
                if (!errors.includes(message)) errors.push(message);
                validLine = false;
            }
        }

        if (type == 'R') {
            newLine = { valid: validLine, lineNumber: index + 1, instruction: { cacheId: cacheId, type: 'R', address: address }}
        } else {
            newLine = { valid: validLine, lineNumber: index + 1, instruction: { cacheId: cacheId, type: 'W', address: address, value: Number(value) }}
        }

        newProgram.push(newLine);
    }

    return { ok: errors.length === 0, error: errors, program: newProgram };
}