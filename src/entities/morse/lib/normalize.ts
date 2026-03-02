export function normalizeText(input: string): string {
    return input.toUpperCase().trim();
}

export function normalizeMorse(input: string): string {
    return input
        .trim()
        .replace(/\s+/g, " ")
        .replace(/\s*\/\s*/g, " / ");
}