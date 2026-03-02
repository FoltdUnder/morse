export type EncodeResult = {
    morse: string;
    unknown: string[];
};

export type DecodeResult = {
    text: string;
    unknown: string[];
};

export type MorseDictionary = Record<string, string>;