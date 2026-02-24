import "./RadarFrame.less";

export function RadarFrame() {
    return (
        <div className="radar-frame">
            <div className="radar-inner">
                <div className="glass-rim">
                    <div className="radar-surface">
                        <div className="radar-placeholder" />
                        <div className="radar-reflection" />
                    </div>
                </div>
            </div>
        </div>
    );
}