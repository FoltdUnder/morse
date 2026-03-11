import { useRef } from "react";
import {type RadarConfig, spawnShipCell} from "@/features/game";
import type { LockedContact, Ship } from "@/entities/ship";
import { validateCharacterInput, applyShipPenalty } from "../lib";

interface UseShipTrackingProps {
    config: RadarConfig;
    onProgress: () => void;
    onLifeLost: () => void;
    onCorrect: () => void;
    onWrong: () => void;
    onClearInput: () => void;
}

export function useShipTracking({
    config,
    onProgress,
    onLifeLost,
    onCorrect,
    onWrong,
    onClearInput,
}: UseShipTrackingProps) {
    const shipRef = useRef<Ship>(spawnShipCell(config.rings, config.tickCount));
    const lockedRef = useRef<LockedContact | null>(null);
    const targetRef = useRef<string | null>(null);
    const enteredRef = useRef<string>("");

    const resetLock = () => {
        lockedRef.current = null;
        targetRef.current = null;
        enteredRef.current = "";
    };

    const spawnNewShip = () => {
        shipRef.current = spawnShipCell(config.rings, config.tickCount);
    };

    const commitChar = (chRaw: string) => {
        const target = targetRef.current;

        if (!target) {
            return;
        }

        const validation = validateCharacterInput(enteredRef.current, chRaw, target);

        if (!validation.isValid) {
            onClearInput();
            onWrong();
            applyFailPenalty();
            return;
        }

        enteredRef.current = validation.nextInput;
        onCorrect();

        if (validation.isComplete) {
            onProgress();
            onClearInput();
            resetLock();
            spawnNewShip();
            onCorrect();
        }
    };

    const applyFailPenalty = () => {
        const ship = shipRef.current;
        onWrong();

        const penalty = applyShipPenalty(ship);

        if (penalty.shouldLoseLife) {
            onLifeLost();
            spawnNewShip();
        } else {
            ship.ring = penalty.newRing;
        }

        // Require reacquire on next sweep
        resetLock();
        onClearInput();
    };

    const reset = () => {
        spawnNewShip();
        resetLock();
    };

    return {
        shipRef,
        lockedRef,
        targetRef,
        resetLock,
        commitChar,
        applyFailPenalty,
        spawnNewShip,
        reset,
    };
}
