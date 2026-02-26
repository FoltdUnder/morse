import "./ControlPanel.less";
import { Readout } from "../ui/Readout";
import { Lamp } from "../ui/Lamp";
import { TelegraphKey } from "../ui/TelegraphKey";
import type {ControlPanelProps} from "./models";
import {useState} from "react";

export function ControlPanel({isKeyDown,onPointerDown, onPointerUp, lives}: ControlPanelProps) {
    const [livesString] = useState(() => '●'.repeat(lives));

    return (
        <div className="panel">
            <div className="panel-left">
                <Lamp state={isKeyDown ? "tx" : "idle"} />
                <TelegraphKey isKeyDown={isKeyDown}
                              onPointerDown={onPointerDown}
                              onPointerUp={onPointerUp}
                />
            </div>

            <div className="panel-center">
                <Readout label="TARGET" value="B3" />
                <Readout label="PROGRESS" value="B ▢" dimValue />
            </div>

            <div className="panel-right">
                <Readout label="SCORE" value="0000" />
                <Readout label="LIVES" value={livesString} />
            </div>
        </div>
    );
}