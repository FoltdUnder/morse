import { useEffect, useRef, useState } from "react";
import { clamp, DOT_THRESHOLD_MS, LETTER_THRESHOLD_MS, MAX_PRESS_MS } from "@/features/game";
import { decodeFromMorse, startTone, stopTone } from "@/shared";

interface UseMorseInputProps {
    isPlaying: boolean;
    onCharacterCommitted: (char: string, isValid: boolean) => void;
}

export function useMorseInput({ isPlaying, onCharacterCommitted }: UseMorseInputProps) {
    const [isKeyDown, setIsKeyDown] = useState(false);
    const pressStartRef = useRef<number | null>(null);

    const morseBufferRef = useRef<string>("");
    const [morseBuffer, setMorseBuffer] = useState("");

    const committedRef = useRef<string[]>([]);
    const [committedUi, setCommittedUi] = useState<string[]>([]);

    const commitTimerRef = useRef<number | null>(null);

    const clearCommitTimer = () => {
        if (commitTimerRef.current != null) {
            window.clearTimeout(commitTimerRef.current);
            commitTimerRef.current = null;
        }
    };

    const clearInput = () => {
        morseBufferRef.current = "";
        setMorseBuffer("");
        clearCommitTimer();
    };

    const scheduleCommitOnSilence = () => {
        clearCommitTimer();

        commitTimerRef.current = window.setTimeout(() => {
            const seq = morseBufferRef.current;
            if (!seq) return;

            committedRef.current = [...committedRef.current, seq];
            setCommittedUi(committedRef.current);

            morseBufferRef.current = "";
            setMorseBuffer("");

            const decoded = decodeFromMorse(seq);
            const ch = decoded.text;
            if (!ch || decoded.unknown.length > 0) {
                onCharacterCommitted("", false);
                return;
            }

            onCharacterCommitted(ch, true);
        }, LETTER_THRESHOLD_MS);
    };

    const startPress = (now: number) => {
        if (pressStartRef.current != null || !isPlaying) return;
        clearCommitTimer();
        pressStartRef.current = now;
        setIsKeyDown(true);
        startTone();
    };

    const endPress = (now: number) => {
        if (pressStartRef.current == null || !isPlaying) return;

        const duration = clamp(now - pressStartRef.current, 0, MAX_PRESS_MS);
        pressStartRef.current = null;
        setIsKeyDown(false);
        stopTone();

        const symbol = duration <= DOT_THRESHOLD_MS ? "." : "-";
        morseBufferRef.current += symbol;
        setMorseBuffer(morseBufferRef.current);

        scheduleCommitOnSilence();
    };

    const reset = () => {
        setIsKeyDown(false);
        pressStartRef.current = null;
        morseBufferRef.current = "";
        setMorseBuffer("");
        committedRef.current = [];
        setCommittedUi([]);
        clearCommitTimer();
    };

    useEffect(() => {
        return () => {
            clearCommitTimer();
            stopTone();
        };
    }, []);

    return {
        isKeyDown,
        morseBuffer,
        committedUi,
        startPress,
        endPress,
        clearInput,
        reset,
    };
}
