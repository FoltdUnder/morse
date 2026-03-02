import { TEXT_TO_MORSE, MORSE_TO_TEXT } from "./alphabet";
import { normalizeText, normalizeMorse } from "./normalize";
import type { EncodeResult, DecodeResult } from "../model/types";

/* Encode: TEXT → MORSE */
export function encodeToMorse(input: string): EncodeResult {
    const text = normalizeText(input);

    const words = text.split(" ");
    const unknown: string[] = [];

    const morseWords = words.map((word) => {
        const letters = word.split("");

        const encodedLetters = letters.map((char) => {
            const code = TEXT_TO_MORSE[char];
            if (!code) {
                unknown.push(char);
                return "";
            }
            return code;
        });

        return encodedLetters.filter(Boolean).join(" ");
    });

    return {
        morse: morseWords.filter(Boolean).join(" / "),
        unknown,
    };
}

/* Decode: MORSE → TEXT */
export function decodeFromMorse(input: string): DecodeResult {
    const morse = normalizeMorse(input);

    const words = morse.split(" / ");
    const unknown: string[] = [];

    const decodedWords = words.map((word) => {
        const letters = word.split(" ");

        const decodedLetters = letters.map((symbol) => {
            const char = MORSE_TO_TEXT[symbol];
            if (!char) {
                unknown.push(symbol);
                return "";
            }
            return char;
        });

        return decodedLetters.filter(Boolean).join("");
    });

    return {
        text: decodedWords.filter(Boolean).join(" "),
        unknown,
    };
}