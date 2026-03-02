import { useMemo, useState } from "react";
import { encodeToMorse } from "@/entities/morse";

export function useMorseEncode(initialText = "SOS HELP") {
    const [text, setText] = useState(initialText);

    const encoded = useMemo(() => encodeToMorse(text), [text]);

    return {
        text,
        setText,
        morse: encoded.morse,
        unknown: encoded.unknown,
    };
}