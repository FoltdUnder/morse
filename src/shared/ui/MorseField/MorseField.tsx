import { useCallback } from "react";
import "./MorseField.less";
import type {MorseFieldProps} from "./types.ts";

export function MorseField({
    inputValue,
    onInputChange,
    outputValue,
    unknown,
    inputPlaceholder,
    inputHint,
    unknownLabel,
}: MorseFieldProps) {
    const handleCopy = useCallback(async () => {
        if (!outputValue) return;

        try {
            await navigator.clipboard.writeText(outputValue);
        } catch {
            // ignore clipboard errors (http / browser restrictions)
        }
    }, [outputValue]);

    return (
        <div className="morse-field__grid">
            <div className="morse-field__panel">
                <div className="morse-field__title">Input</div>

                <textarea
                    className="morse-field__textarea"
                    value={inputValue}
                    onChange={(e) => onInputChange(e.target.value)}
                    placeholder={inputPlaceholder}
                    rows={6}
                />

                <div className="morse-field__hint">
                    {inputHint}
                </div>
            </div>

            <div className="morse-field__panel">
                <div className="morse-field__title">
                    Output
                    <button
                        className="morse-field__copy-button"
                        onClick={handleCopy}
                        disabled={!outputValue}
                    >
                        Copy
                    </button>
                </div>

                <div className="morse-field__output-box">
                    {outputValue ? (
                        <pre>{outputValue}</pre>
                    ) : (
                        <span className="morse-field__muted">Nothing yet</span>
                    )}
                </div>

                {!!unknown.length && (
                    <div className="morse-field__warn">
                        {unknownLabel}: <code>{unknown.join(" ")}</code>
                    </div>
                )}
            </div>
        </div>
    );
}
