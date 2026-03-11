export interface ValidationResult {
    isValid: boolean;
    nextInput: string;
    isComplete: boolean;
}

export function validateCharacterInput(
    currentInput: string,
    newChar: string,
    target: string
): ValidationResult {
    const normalizedChar = newChar.toUpperCase();
    const nextInput = (currentInput + normalizedChar).slice(0, target.length);

    const isValid = target.startsWith(nextInput);
    const isComplete = nextInput === target;

    return {
        isValid,
        nextInput: isValid ? nextInput : currentInput,
        isComplete,
    };
}

export function isInputComplete(input: string, target: string): boolean {
    return input === target;
}

export function normalizeInput(char: string): string {
    return char.toUpperCase();
}
