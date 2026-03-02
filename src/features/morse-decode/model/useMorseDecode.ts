import { useMemo, useState } from "react";
import { decodeFromMorse } from "@/entities/morse";

export function useMorseDecode(initialMorse = "... --- ... / .... . .-.. .--.") {
    const [morse, setMorse] = useState(initialMorse);

    const decoded = useMemo(() => decodeFromMorse(morse), [morse]);

    return {
        morse,
        setMorse,
        text: decoded.text,
        unknown: decoded.unknown,
    };
}