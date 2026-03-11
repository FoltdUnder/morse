import { useRef } from "react";
import { spawnShipCell } from "@/features/game";
import type { LockedContact, Ship } from "@/entities/ship";
import type { RadarConfig } from "../lib";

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
        console.log("commitChar", chRaw, target);
        if (!target) {
            return;
        }

        const ch = chRaw.toUpperCase();
        const next = (enteredRef.current + ch).slice(0, target.length);
        console.log("next", next);

        // Fast feedback
        if (!target.startsWith(next)) {
            onClearInput();
            onWrong();
            applyFailPenalty();
            return;
        }

        enteredRef.current = next;
        onCorrect();

        if (next === target) {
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

        if (ship.ring > 1) {
            ship.ring -= 1; // Move closer to center
        } else {
            // Already at center ring -> lose life and reset
            onLifeLost();
            spawnNewShip();
        }

        // Require reacquire on next sweep
        lockedRef.current = null;
        targetRef.current = null;
        enteredRef.current = "";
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
