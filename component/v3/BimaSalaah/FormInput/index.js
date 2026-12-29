import React from "react";

import { Form } from 'react-bootstrap';

import style from "./style.module.css";

export default function FormInput(props) {
    const { label, type, placeholder, required, as, value, onChange, errors } = props;
    return (
        <>
            <Form.Group className={`${style.frmInputGrp} mb-4`}>
                {label ? (
                    <Form.Label className={style.frmLabel}>{label}</Form.Label>
                ) : null}
                <Form.Control className={`${style.frmInput} ${as === 'textarea' ? style.frmTxtara : ''}`} type={type} value={value} onChange={onChange} placeholder={placeholder} required={required === 'true'} as={as} />
                {errors && (
                    <div
                        className={`font12-m text-red ${style.infoText}`}
                    >
                        * {errors}
                    </div>
                )}
            </Form.Group>
        </>
    )
}
