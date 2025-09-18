import React from "react";
import FormControl from "@material-ui/core/FormControl";
import InputLabel from "@material-ui/core/InputLabel";
import Select from "@material-ui/core/Select";
import MenuItem from "@material-ui/core/MenuItem";

interface SelectControlProps {
    fieldId: string,
    label: string;
    value: string,
    onChange: (value: string) => void;
    options: string[];
    addEmptyToTop?: boolean;
    disabled?: boolean;
}

export const SelectControl: React.FC<SelectControlProps> = ({ fieldId, label, value, onChange, options, addEmptyToTop, disabled }) => {
    return (
        <FormControl style={{ width: "100%" }}>
            <InputLabel htmlFor={fieldId}>{label}</InputLabel>
            <Select
                disabled={disabled}
                value={value}
                variant="outlined"
                onChange={(e) => onChange(e.target.value)}
                inputProps={{
                    id: fieldId
                }}
            >
                {addEmptyToTop ? <MenuItem key="__EMPTY__" value=""></MenuItem> : null}
                {options.map(o =>
                    <MenuItem key={o} value={o}>{o}</MenuItem>)}
            </Select>
        </FormControl>
    );
}