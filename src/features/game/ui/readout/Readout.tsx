import "./Readout.less";

export function Readout(props: {
    label: string;
    value: string;
    dimValue?: boolean;
}) {
    const { label, value, dimValue } = props;

    return (
        <div className="readout">
            <div className="readout-label">{label}</div>
            <div className={`readout-value ${dimValue ? "dim" : ""}`}>
                {value}
            </div>
        </div>
    );
}