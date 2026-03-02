import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { encodeToMorse, decodeFromMorse } from "../../morse/morse.ts";
import "./MainPage.less";

type Mode = "encoder" | "decoder";

export function MainPage() {
    const navigate = useNavigate();
    const [mode, setMode] = useState<Mode>("encoder");

    const [text, setText] = useState("SOS HELP");
    const [morse, setMorse] = useState("... --- ... / .... . .-.. .--.");

    const isEncoder = mode === "encoder";

    const encoded = useMemo(() => encodeToMorse(text), [text]);
    const decoded = useMemo(() => decodeFromMorse(morse), [morse]);

    const output = isEncoder ? encoded.morse : decoded.text;
    const unknown = isEncoder ? encoded.unknown : decoded.unknown;

    async function handleCopy() {
        if (!output) return;
        try {
            await navigator.clipboard.writeText(output);
        } catch {
            // ignore clipboard errors (http / browser restrictions)
        }
    }

    return (
        <div className="main-page">
            <header className="main-header">
                <div className="title-block">
                    <h1>Morse Radar</h1>
                    <p className="subtitle">
                        Train with the game or use the free Morse tool.
                    </p>
                </div>

                <div className="primary-actions">
                    <button
                        className="primary"
                        onClick={() => navigate("/game")}
                    >
                        Play game
                    </button>

                    <button
                        className="ghost"
                        onClick={() => setMode("encoder")}
                    >
                        Free tool
                    </button>
                </div>
            </header>

            <section className="tool-card">
                <div className="tool-tabs">
                    <button
                        className={`tab ${mode === "encoder" ? "active" : ""}`}
                        onClick={() => setMode("encoder")}
                    >
                        Encoder (text → Morse)
                    </button>

                    <button
                        className={`tab ${mode === "decoder" ? "active" : ""}`}
                        onClick={() => setMode("decoder")}
                    >
                        Decoder (Morse → text)
                    </button>
                </div>

                <div className="tool-grid">
                    <div className="panel">
                        <div className="panel-title">Input</div>

                        <textarea
                            value={isEncoder ? text : morse}
                            onChange={(e) =>
                                isEncoder
                                    ? setText(e.target.value)
                                    : setMorse(e.target.value)
                            }
                            placeholder={
                                isEncoder
                                    ? "Type text..."
                                    : 'Type morse... example: "... --- ... / .... . .-.. .--."'
                            }
                            rows={6}
                        />

                        <div className="hint">
                            {isEncoder ? (
                                <>
                                    Letters are separated by space. Words by{" "}
                                    <code>/</code>.
                                </>
                            ) : (
                                <>
                                    Use spaces between letters and{" "}
                                    <code>/</code> between words.
                                </>
                            )}
                        </div>
                    </div>

                    {/* OUTPUT PANEL */}
                    <div className="panel">
                        <div className="panel-title">
                            Output
                            <div className="panel-actions">
                                <button
                                    className="small"
                                    onClick={handleCopy}
                                    disabled={!output}
                                >
                                    Copy
                                </button>
                            </div>
                        </div>

                        <div className="output-box">
                            {output ? (
                                <pre>{output}</pre>
                            ) : (
                                <span className="muted">Nothing yet</span>
                            )}
                        </div>

                        {!!unknown.length && (
                            <div className="warn">
                                Unknown {isEncoder ? "characters" : "codes"}:{" "}
                                <code>{unknown.join(" ")}</code>
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
}