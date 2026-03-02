import { useCallback } from "react";
import { useMorseEncode } from "../model/useMorseEncode";
import "@/shared/ui/MorseFieldLayout/MorseFieldLayout.less";

export function MorseEncodeField() {
    const { text, setText, morse, unknown } = useMorseEncode();

    const handleCopy = useCallback(async () => {
        if (!morse) return;
        try {
            await navigator.clipboard.writeText(morse);
        } catch {
            // ignore
        }
    }, [morse]);

    return (
        <div className="tool-grid">
            <div className="panel">
                <div className="panel-title">Input</div>

                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type text..."
                    rows={6}
                />

                <div className="hint">
                    Letters are separated by space. Words by <code>/</code>.
                </div>
            </div>

            <div className="panel">
                <div className="panel-title">
                    Output
                    <div className="panel-actions">
                        <button className="small" onClick={handleCopy} disabled={!morse}>
                            Copy
                        </button>
                    </div>
                </div>

                <div className="output-box">
                    {morse ? <pre>{morse}</pre> : <span className="muted">Nothing yet</span>}
                </div>

                {!!unknown.length && (
                    <div className="warn">
                        Unknown characters: <code>{unknown.join(" ")}</code>
                    </div>
                )}
            </div>
        </div>
    );
}