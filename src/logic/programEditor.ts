import { type Op } from './system.ts';
import { numCaches } from '../ui/formBuilder.ts';

export type Line = {
    valid: boolean;
    Instruction: Op;
}

function isIntegerString(value: string): boolean {
  // Optional leading minus sign, followed by one or more digits
  return /^-?\d+$/.test(value.trim());
}

export function parseProgram(program: string): { ok: boolean, error: string[], program: Line[] } {
    let newProgram: Line[] = [];
    const errors: string[] = [];
    const lines = program.split(/\r?\n/);

    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) continue;

        // Parser Logic
        let newLine: Line;
        let value: string = "0";
        let validLine = true;
        const variable = line.split(" ");

        const type = variable[0];
        if (!(type == 'R' || type == 'W') &&
            !(errors.includes("Instruction Type must only be R for read or W for write"))) {
            errors.push("Instruction Type must only be R for read or W for write");
            validLine = false;
        }

        const cacheId = Number(variable[1]);
        if (!(cacheId >= 0 && cacheId <= numCaches) &&
            !(errors.includes("CacheId must be for one of the existing caches"))) {
            errors.push("CacheId must be for one of the existing caches");
            validLine = false;
        }

        const address = Number(variable[2]);
        if (!(address >= 0 && address <= 0xFF) &&
            !(errors.includes("Address out of bounds"))) {
            errors.push("Address out of bounds");
            validLine = false;
        }

        if (variable[0] == 'W') {
            value = variable[3];

            if (!isIntegerString(value) &&
            !(errors.includes("Written values must be Integers"))) {
                errors.push("Written values must be Integers");
                validLine = false;
            }
        }

        if (type == 'R') {
            newLine = { valid: validLine, Instruction: { cacheId: cacheId, type: 'R', address: address }}
        } else {
            newLine = { valid: validLine, Instruction: { cacheId: cacheId, type: 'W', address: address, value: Number(value) }}
        }

        newProgram.push(newLine);
    }

    return { ok: errors.length === 0, error: errors, program: newProgram };
}