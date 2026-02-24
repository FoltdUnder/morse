import "./ControlPanel.less";
import { Readout } from "../ui/Readout";
import { Lamp } from "../ui/Lamp";
import { TelegraphKey } from "../ui/TelegraphKey";

export function ControlPanel() {
    return (
        <div className="panel">
            <div className="panel-left">
                <Lamp state="idle" />
                <TelegraphKey pressed={false} />
            </div>

            <div className="panel-center">
                <Readout label="TARGET" value="B3" />
                <Readout label="PROGRESS" value="B ▢" dimValue />
            </div>

            <div className="panel-right">
                <Readout label="SCORE" value="0000" />
                <Readout label="LIVES" value="● ● ●" />
            </div>
        </div>
    );
}