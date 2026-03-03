import type {ReactNode} from "react";

export interface MorseFieldProps {
    inputValue: string;
    onInputChange: (value: string) => void;
    outputValue: string;
    unknown: string[];
    inputPlaceholder: string;
    inputHint: ReactNode;
    unknownLabel: string;
}