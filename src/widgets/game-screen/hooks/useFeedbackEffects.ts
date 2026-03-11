import { useRef } from "react";
import { playCorrectInputSound, playWrongInputSound } from "@/shared";

export function useFeedbackEffects() {
    const greenPulseRef = useRef(0);
    const redFlickerRef = useRef(0);

    const triggerGreen = () => {
        greenPulseRef.current = 1;
        playCorrectInputSound();
    };

    const triggerRed = () => {
        redFlickerRef.current = 1;
        playWrongInputSound();
    };

    const reset = () => {
        greenPulseRef.current = 0;
        redFlickerRef.current = 0;
    };

    return {
        greenPulseRef,
        redFlickerRef,
        triggerGreen,
        triggerRed,
        reset,
    };
}
