import type {Ship} from '../models';

export function spawnShipCell(rings: number, tickCount: number): Ship {
    return {
        sectorIndex: Math.floor(Math.random() * tickCount),
        ring: 1 + Math.floor(Math.random() * rings),
    };
}
