import "./TelegraphKey.less";

export function TelegraphKey({ pressed }: { pressed: boolean }) {
    return (
        <div className="key">
            <div className="key-label">KEY</div>
            <div className={`key-button ${pressed ? "pressed" : ""}`} />
        </div>
    );
}