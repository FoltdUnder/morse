import { HIT_RADIUS, START_LIVES } from '../constants';
import { spawnShip } from '../helpers';
import type { GameAction, GameState } from '../models';

export const initialState: GameState = {
    ships: [],
    lives: START_LIVES,
    lastTs: null,
};

export function gameReducer(state: GameState, action: GameAction): GameState {
    switch (action.type) {
        case 'INIT': {
            // Ensure exactly one ship exists
            return {
                ...state,
                ships: state.ships.length ? state.ships : [spawnShip()],
            };
        }

        case 'SPAWN_SHIP': {
            return { ...state, ships: [spawnShip()] }; // keep 1 ship only
        }

        case 'TICK': {
            const { now } = action;

            // First tick sets baseline time
            if (state.lastTs == null) {
                return { ...state, lastTs: now };
            }

            const dt = Math.max(0, (now - state.lastTs) / 1000);
            const ships = state.ships.map((s) => ({
                ...s,
                radius: s.radius - s.speed * dt,
            }));

            // Detect hit center (simple)
            const hit = ships.find((s) => s.radius <= HIT_RADIUS);

            if (hit) {
                // life decreases + new ship spawns
                return {
                    ...state,
                    lastTs: now,
                    lives: Math.max(0, state.lives - 1),
                    ships: [spawnShip()],
                };
            }

            return { ...state, lastTs: now, ships };
        }

        case 'SHIP_HIT_CENTER': {
            // Not strictly needed if we handle in TICK; keep for extensibility
            return {
                ...state,
                lives: Math.max(0, state.lives - 1),
                ships: [spawnShip()],
            };
        }

        default:
            return state;
    }
}