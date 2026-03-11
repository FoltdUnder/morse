import type { Ship } from "@/entities/ship";

export interface PenaltyResult {
    shouldLoseLife: boolean;
    newRing: number;
}

export function applyShipPenalty(ship: Ship): PenaltyResult {
    if (ship.ring > 1) {
        return {
            shouldLoseLife: false,
            newRing: ship.ring - 1,
        };
    } else {
        return {
            shouldLoseLife: true,
            newRing: ship.ring,
        };
    }
}

export function shouldLoseLife(ship: Ship): boolean {
    return ship.ring <= 1;
}

export function moveShipCloser(ship: Ship): void {
    if (ship.ring > 1) {
        ship.ring -= 1;
    }
}
