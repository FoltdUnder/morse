export const WORD_SEP = " / ";
export const LETTER_SEP = " ";
export const UNKNOWN_CHAR = "";

export const CHAR_TO_MORSE: Record<string, string> = {
    A: ".-",    B: "-...",  C: "-.-.",  D: "-..",   E: ".",
    F: "..-.",  G: "--.",   H: "....",  I: "..",    J: ".---",
    K: "-.-",   L: ".-..",  M: "--",    N: "-.",    O: "---",
    P: ".--.",  Q: "--.-",  R: ".-.",   S: "...",   T: "-",
    U: "..-",   V: "...-",  W: ".--",   X: "-..-",  Y: "-.--",
    Z: "--..",
    "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-",
    "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
    ".": ".-.-.-", ",": "--..--", "?": "..--..", "'": ".----.",
    "!": "-.-.--", "/": "-..-.", "(": "-.--.", ")": "-.--.-",
    "&": ".-...",  ":": "---...", ";": "-.-.-.", "=": "-...-",
    "+": ".-.-.",  "-": "-....-", "_": "..--.-", "\"": ".-..-.",
    "$": "...-..-", "@": ".--.-.",
};

export const MORSE_TO_CHAR: Record<string, string> = Object.fromEntries(
    Object.entries(CHAR_TO_MORSE).map(([k, v]) => [v, k])
);

/**
 * Encodes text to Morse code.
 * - Letters separated by single space
 * - Words separated by " / "
 */
export function encodeToMorse(text: string): { morse: string; unknown: string[] } {
    const unknown = new Set<string>();
    const upper = text.toUpperCase().trim();

    if (!upper) return { morse: "", unknown: [] };

    const morse = upper
        .split(/\s+/)
        .map(word => {
            return Array.from(word)
                .map(ch => {
                    const code = CHAR_TO_MORSE[ch];
                    if (!code) {
                        unknown.add(ch);
                        return null;
                    }
                    return code;
                })
                .filter((code): code is string => code !== null)
                .join(LETTER_SEP);
        })
        .filter(Boolean)
        .join(WORD_SEP);

    return { morse, unknown: Array.from(unknown) };
}

/**
 * Decodes Morse code into text.
 * - Word separators: "/" OR "|" OR 3+ spaces OR newline
 * - Letters separated by spaces
 */
export function decodeFromMorse(input: string): { text: string; unknown: string[] } {
    const unknown = new Set<string>();
    const normalized = input
        .replace(/[|\n]/g, "/") // Convert alternative word separators
        .replace(/\s{3,}/g, " / ") // Convert multiple spaces to word separator
        .trim();

    if (!normalized) return { text: "", unknown: [] };

    const text = normalized
        .split(/\s*\/\s*/) // Split by word separator (optionally surrounded by spaces)
        .map(word => {
            return word
                .split(/\s+/)
                .map(code => {
                    const ch = MORSE_TO_CHAR[code];
                    if (!ch) {
                        unknown.add(code);
                        return UNKNOWN_CHAR;
                    }
                    return ch;
                })
                .join("");
        })
        .join(" ");

    return { text, unknown: Array.from(unknown) };
}