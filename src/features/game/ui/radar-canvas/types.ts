import * as React from "react";
import type {LockedContact, Ship} from "../../../../entities/ship";

export type RadarProps = {
    shipRef: React.RefObject<Ship> | null;
    sweepAngleRef: React.RefObject<number>;
    lockedRef: React.RefObject<LockedContact | null>;
    targetRef: React.RefObject<string | null>;
    greenPulseRef: React.RefObject<number>;
    redFlickerRef: React.RefObject<number>;
};
