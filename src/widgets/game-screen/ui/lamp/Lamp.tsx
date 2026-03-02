import "./Lamp.less";

type LampState = "idle" | "tx" | "error";

export function Lamp({ state }: { state: LampState }) {
    return (
        <div className={`lamp ${state}`}>
            <div className="lamp-bulb" />
            <div className="lamp-label">SIGNAL</div>
        </div>
    );
}