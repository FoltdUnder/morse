import "./TelegraphKey.less";
import type {TelegraphKeyProps} from "../game/models";

export function TelegraphKey({ isKeyDown, onPointerDown, onPointerUp }: TelegraphKeyProps) {
    return (
        <div className="key">
            <div className="key-label">KEY</div>
            <div className={`key-button ${isKeyDown ? "pressed" : ""}`}
                 onPointerDown={(e) => {
                     e.currentTarget.setPointerCapture(e.pointerId);
                     onPointerDown(performance.now());
                 }}
                 onPointerUp={() => {onPointerUp(performance.now()); console.log('onPointerUp')}}
                 onPointerCancel={() => {onPointerUp(performance.now()); console.log('onPointerCancel')}}
                 onLostPointerCapture={() => {onPointerUp(performance.now()); console.log('onLostPointerCapture')}}
            />
        </div>
    );
}