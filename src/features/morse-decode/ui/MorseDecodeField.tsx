import { useMorseDecode } from "../model/useMorseDecode";
import { MorseField } from "@/shared/ui/MorseField";

export function MorseDecodeField() {
    const { morse, setMorse, text, unknown } = useMorseDecode();

    return (
        <MorseField
            inputValue={morse}
            onInputChange={setMorse}
            outputValue={text}
            unknown={unknown}
            inputPlaceholder='Type morse... example: "... --- ... / .... . .-.. .--."'
            inputHint={<>Use spaces between letters and <code>/</code> between words.</>}
            unknownLabel="Unknown codes"
        />
    );
}