import { useMorseEncode } from "../model/useMorseEncode";
import { MorseField } from "@/shared/ui/MorseField";

export function MorseEncodeField() {
    const { text, setText, morse, unknown } = useMorseEncode();

    return (
        <MorseField
            inputValue={text}
            onInputChange={setText}
            outputValue={morse}
            unknown={unknown}
            inputPlaceholder="Type text..."
            inputHint={<>Letters are separated by space. Words by <code>/</code>.</>}
            unknownLabel="Unknown characters"
        />
    );
}