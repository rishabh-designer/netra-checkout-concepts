import React from "react";
import { ToastContainer, Toast, Button } from 'react-bootstrap';
import Image from 'next/image'
import { NEXT_IMAGE_BASE_URL } from '@/utils';

import style from './style.module.css'

import UndoIcon from '../Icons/Undo'

export default function ToastCard(props) {
    const { onClose, show, delay, undo, variant, message } = props;
    return (
        <>
            <Toast onClose={onClose} show={show} delay={delay} autohide={true} className={`${style.toastCol} ${variant === 'success' ? style.toastSuccess : null} ${variant === 'warning' ? style.toastWarning : null} ${variant === 'error' ? style.toastDanger : null}`}>
                <Toast.Header className={`justify-content-end ${style.toastHdr}`}></Toast.Header>
                <Toast.Body className={style.toastBody}>
                    <div className={style.toastInfo}>
                        {variant === 'success' ? (
                            <Image src={`https://${NEXT_IMAGE_BASE_URL}/icons/successIcon.svg`} width={24} height={24} alt="Success Icon" />
                        ) : (
                            null
                        )}

                        {variant === 'warning' ? (
                            <Image src={`https://${NEXT_IMAGE_BASE_URL}/icons/warningIcon.svg`} width={24} height={24} alt="Warning Icon" />
                        ) : (
                            null
                        )}

                        {variant === 'error' ? (
                            <Image src={`https://${NEXT_IMAGE_BASE_URL}/icons/errorIcon.svg`} width={24} height={24} alt="Error Icon" />
                        ) : (
                            null
                        )}

                        <p>{message}</p>
                    </div>
                    {undo ? (
                        <div className='text-end mt-3'>
                            <Button className={style.toastUndoBtn} onClick={onClose} type="button">
                                <UndoIcon
                                    width={15}
                                    height={12}
                                />
                                Undo
                            </Button>
                        </div>
                    ) : (
                        null
                    )}
                </Toast.Body>
            </Toast>
        </>
    )
}
