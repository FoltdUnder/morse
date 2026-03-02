import { useState } from "react";
import "./MorseToolCard.less";
import { MorseEncodeField } from "@/features/morse-encode";
import { MorseDecodeField } from "@/features/morse-decode";

type Mode = "encoder" | "decoder";

export function MorseToolCard() {
    const [mode, setMode] = useState<Mode>("encoder");

    return (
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

            {mode === "encoder" ? <MorseEncodeField /> : <MorseDecodeField />}
        </section>
    );
}