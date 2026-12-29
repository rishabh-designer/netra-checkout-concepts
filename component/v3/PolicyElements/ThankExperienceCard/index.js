import React, { useState } from 'react';
import Image from 'next/image'
import { NEXT_IMAGE_BASE_URL } from '@/utils';

import { Form } from "react-bootstrap";

import ButtonItem from "@/component/v3/Button";

import style from './style.module.css'

export default function ThankExperienceCard() {
    const [selectedExperience, setSelectedExperience] = useState('');
    const [feedback, setFeedback] = useState('');
    const [errors, setErrors] = useState({ experience: false, feedback: false });

    const handleRadioChange = (e) => {
        setSelectedExperience(e.target.value);
    };

    const handleTextareaChange = (e) => {
        setFeedback(e.target.value);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const newErrors = {
            experience: !selectedExperience,
            feedback: feedback.trim() === '',
        };

        setErrors(newErrors);

        if (!newErrors.experience && !newErrors.feedback) {
            alert("Feedback submitted!");
        }
    };
    return (
        <>
            <div className={style.thnkExprncCol}>
                <div className={style.thnkExprncTtl}>
                    <h3>Tell us your experience</h3>
                    <p>Your feedback helps us to understand your needs better and tailor your needs accordingly.</p>
                </div>
                <div className={style.thnkExprncForm}>
                    <Form onSubmit={handleSubmit}>
                        <div className={`${style.thnkExprncRadio} ${errors.experience ? style.error : ""}`}>
                            <label>
                                <input
                                    type="radio"
                                    name="experience"
                                    value="notGood"
                                    onChange={handleRadioChange}
                                />
                                <span>
                                    <i>
                                        <Image
                                            src={`https://${NEXT_IMAGE_BASE_URL}/v3/thankYou/loveIt_icon.webp`}
                                            width={20}
                                            height={20}
                                            alt="Not good"
                                        />
                                    </i>
                                    Not good
                                </span>
                            </label>
                            <label>
                                <input
                                    type="radio"
                                    name="experience"
                                    value="okayish"
                                    onChange={handleRadioChange}
                                />
                                <span>
                                    <i>
                                        <Image
                                            src={`https://${NEXT_IMAGE_BASE_URL}/v3/thankYou/okayish_icon.webp`}
                                            width={20}
                                            height={20}
                                            alt="Okayish"
                                        />
                                    </i>
                                    Okayish
                                </span>
                            </label>
                            <label>
                                <input
                                    type="radio"
                                    name="experience"
                                    value="loveIt"
                                    onChange={handleRadioChange}
                                />
                                <span>
                                    <i>
                                        <Image
                                            src={`https://${NEXT_IMAGE_BASE_URL}/v3/thankYou/notGood_icon.webp`}
                                            width={20}
                                            height={20}
                                            alt="Love it!"
                                        />
                                    </i>
                                    Love it!
                                </span>
                            </label>
                        </div>
                        <div className={`${style.thnkExprncTextarea} ${errors.feedback ? style.error : ""}`}>
                            <label>Have more to say?</label>
                            <div>
                                <textarea
                                    value={feedback}
                                    onChange={handleTextareaChange}
                                    placeholder="The Instant Quote process was amazing!"
                                    required
                                />
                            </div>
                        </div>
                        <div className={style.thnkExprncBtn}>
                            <ButtonItem
                                title="Submit Feedback"
                                variante="orange"
                                size="small"
                                onClick={handleSubmit}
                            />
                        </div>
                    </Form>
                </div>
            </div>
        </>
    )
}
