export type RadarConfig = {
    rotationSeconds: number;
    fadeAlpha: number;
    rings: number;
    tickCount: number;
    sweepSpreadRad: number;
    sectorLetters: string;
};



export type RadarDrawEnv = {
    ctx: CanvasRenderingContext2D;
    w: number;
    h: number;
    r: number;
};
