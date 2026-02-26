const MORSE: Record<string, string> = {
    ".-": "A",
    "-...": "B",
    "-.-.": "C",
    "-..": "D",
    ".": "E",
    "..-.": "F",
    "--.": "G",
    "....": "H",
    ".----": "1",
    "..---": "2",
    "...--": "3",
    "....-": "4",
};

export function decodeMorse(seq: string) {
    return MORSE[seq] ?? null;
}