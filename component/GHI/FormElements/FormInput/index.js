import React from "react";
import Image from 'next/image'
import { NEXT_IMAGE_BASE_URL } from '@/utils';

import { Form, FloatingLabel, OverlayTrigger, Tooltip } from 'react-bootstrap';

import form from '@/assets/css/form.module.css'

export default function FormInput(props) {
    const { title, tooltip, label, type, placeholder, required,value,onChange } = props;
    return (
        <>
            <Form.Group className="floatFormGroup mb-4">
                {title ? (
                    <Form.Label htmlFor="coverDetails" className={`mb-4 ${form.formLabel}`}>
                        <span>{title}</span>
                        {tooltip ? (
                            <OverlayTrigger
                                placement="top"
                                overlay={<Tooltip>{tooltip}</Tooltip>}
                            >
                                {({ ref, ...triggerHandler }) => (
                                    <i className='tooltipIcon' {...triggerHandler}>
                                        <Image
                                            ref={ref}
                                            src={`https://${NEXT_IMAGE_BASE_URL}/ghi/icons/tooltipIcon.svg`}
                                            width="20"
                                            height="20"
                                            alt="Remark Icon"
                                        />
                                    </i>
                                )}
                            </OverlayTrigger>
                        ):(
                            null
                        )}
                    </Form.Label>
                ):(
                    null
                )}
                <FloatingLabel controlId={label} label={label} >
                    <Form.Control className={`${form.formInput}`} type={type} value={value} onChange={onChange} placeholder={placeholder} required={required === 'true'} />
                </FloatingLabel>
            </Form.Group>
        </>
    )
}
