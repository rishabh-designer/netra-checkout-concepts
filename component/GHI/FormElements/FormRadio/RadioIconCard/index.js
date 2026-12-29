import React from "react";
import Image from 'next/image'
import { NEXT_IMAGE_BASE_URL } from '@/utils';

import { Form } from 'react-bootstrap';

import radioIconStyle from '@/assets/css/radioIconCheckbox.module.css'

export default function RadioIconCard(props) {
    const { customClass, activeClass, icon, name, label, id, value, checked, onChange, required, children } = props;
    return (
        <>
            <div className={`${radioIconStyle.radioIconCol} ${icon ? null : radioIconStyle.radioNoIconCol} ${customClass} ${activeClass}`}>
                <span>
                    <Image src={`https://${NEXT_IMAGE_BASE_URL}/ghi/icons/radioCheckIcon.svg`} width={16} height={11} alt="Check Icon" />
                </span>
                {children}
                <Form.Check
                    type="radio"
                    id={name + id}
                    name={name}
                    label={label}
                    value={value}
                    checked={checked}
                    onChange={onChange}
                    required={required === 'true'}
                    className={`${radioIconStyle.radioIconCheckox}`}
                />
                {icon ? (
                    <i>
                        <Image src={icon} width={80} height={80} alt={label} />
                    </i>
                ) : (
                    null
                )}
                
            </div>
        </>
    )
}
