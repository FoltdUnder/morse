import { useCallback } from "react";
import { useMorseDecode } from "../model/useMorseDecode";
import "@/shared/ui/MorseFieldLayout/MorseFieldLayout.less";

export function MorseDecodeField() {
    const { morse, setMorse, text, unknown } = useMorseDecode();

    const handleCopy = useCallback(async () => {
        if (!text) return;

        try {
            await navigator.clipboard.writeText(text);
        } catch {
            // ignore clipboard errors (http / browser restrictions)
        }
    }, [text]);

    return (
        <div className="tool-grid">
            <div className="panel">
                <div className="panel-title">Input</div>

                <textarea
                    value={morse}
                    onChange={(e) => setMorse(e.target.value)}
                    placeholder='Type morse... example: "... --- ... / .... . .-.. .--."'
                    rows={6}
                />

                <div className="hint">
                    Use spaces between letters and <code>/</code> between words.
                </div>
            </div>

            <div className="panel">
                <div className="panel-title">
                    Output
                    <div className="panel-actions">
                        <button
                            className="small"
                            onClick={handleCopy}
                            disabled={!text}
                        >
                            Copy
                        </button>
                    </div>
                </div>

                <div className="output-box">
                    {text ? (
                        <pre>{text}</pre>
                    ) : (
                        <span className="muted">Nothing yet</span>
                    )}
                </div>

                {!!unknown.length && (
                    <div className="warn">
                        Unknown codes: <code>{unknown.join(" ")}</code>
                    </div>
                )}
            </div>
        </div>
    );
}