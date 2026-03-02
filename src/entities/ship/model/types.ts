export type Ship = {
    sectorIndex: number; // 0..tickCount-1
    ring: number;        // 1..rings
};

export type LockedContact = {
    sectorIndex: number;
    ring: number;
    angle: number;   // snapshot for drawing
    radius: number;  // snapshot for drawing
    coord: string;   // "B3"
};