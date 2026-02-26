import * as React from "react";

export type Ship = {
    id: string;
    angle: number;   // radians
    radius: number;  // 1.0 at spawn, moves toward 0
    speed: number;   // radius units per second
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
};

export type ControlPanelProps = {
    isKeyDown: boolean;
    lives: number;
    onPointerDown:  (now: number) => void;
    onPointerUp: (now: number) => void;
};

export type TelegraphKeyProps = {
    isKeyDown: boolean;
    onPointerDown: (now: number) => void;
    onPointerUp: (now: number) => void;
};

export type BlipState = {
    intensity: number;
    lastNow: number;
    isTouched: boolean;
    shipId: string | null;
};

export type RadarDrawEnv = {
    ctx: CanvasRenderingContext2D;
    w: number;
    h: number;
    r: number;
};