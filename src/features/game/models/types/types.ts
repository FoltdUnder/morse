import * as React from "react";

export type Ship = {
    sectorIndex: number; // 0..tickCount-1
    ring: number;        // 1..rings
};

export type GameState = {
    ships: Ship[];
    lives: number;
    lastTs: number | null;
};

export type RadarConfig = {
    rotationSeconds: number;
    fadeAlpha: number;
    rings: number;
    tickCount: number;
    sweepSpreadRad: number;
    sectorLetters: string;
};

export type GameAction =
    | { type: 'INIT' }
    | { type: 'TICK'; now: number }
    | { type: 'SPAWN_SHIP' }
    | { type: 'SHIP_HIT_CENTER'; shipId: string };

export type RadarProps = {
    shipRef: React.RefObject<Ship> | null;
    sweepAngleRef: React.RefObject<number>;
    lockedRef: React.RefObject<LockedContact | null>;
    targetRef: React.RefObject<string | null>;
    greenPulseRef: React.RefObject<number>;
    redFlickerRef: React.RefObject<number>;
};

export type ControlPanelProps = {
    isKeyDown: boolean;
    lives: number;
    progress: number;
    score: number;
    target: React.RefObject<string | null>;
    gameState: "start" | "playing" | "gameover";
    onPointerDown:  (now: number) => void;
    onPointerUp: (now: number) => void;
};

export type TelegraphKeyProps = {
    isKeyDown: boolean;
    onPointerDown: (now: number) => void;
    onPointerUp: (now: number) => void;
};

export type RadarDrawEnv = {
    ctx: CanvasRenderingContext2D;
    w: number;
    h: number;
    r: number;
};

export type LockedContact = {
    sectorIndex: number;
    ring: number;
    angle: number;   // snapshot for drawing
    radius: number;  // snapshot for drawing
    coord: string;   // "B3"
};