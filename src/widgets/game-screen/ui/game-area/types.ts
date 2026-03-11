import type { RefObject } from "react";
import type { useShipTracking, useFeedbackEffects, useGameState, useMorseInput } from "../../hooks";

export interface GameAreaProps {
    ship: ReturnType<typeof useShipTracking>;
    morseInput: ReturnType<typeof useMorseInput>;
    gameState: ReturnType<typeof useGameState>;
    feedback: ReturnType<typeof useFeedbackEffects>;
    sweepAngleRef: RefObject<number>;
    onPointerDown: (now: number) => void;
    onPointerUp: (now: number) => void;
}
