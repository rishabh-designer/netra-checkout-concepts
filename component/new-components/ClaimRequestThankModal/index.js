import React from "react";

import ContentModal from "@/component/new-components/ContentModal";
import ButtonItem from "@/component/v4/Button";
import ButtonItemV3 from "@/component/v3/Button";

import ListSeperator from "@/component/v4/Icons/ListSeperator";
import CheckIcon from "@/component/v4/Icons/CheckIcon";
import ShieldFillIcon from "@/component/v4/Icons/ShieldFillIcon";
import InstantIcon from "@/component/v4/Icons/InstantIcon";
import StarFloatIcon from "@/component/v4/Icons/StarFloatIcon";

import modalStyles from "@/component/new-components/ContentModal/style.module.css";

export default function ClaimRequestThankModal(props) {
    const { show, handleClose, actionClick, trackingId } = props;

    return (
        <>
            <ContentModal
                show={show}
                handleClose={handleClose}
                title="Endorsement Request Submitted!"
                isPreviewModal={true}
            >
                <div className={modalStyles.previewListOuter}>
                    <p className="font16-m text-secondaryLight2">Your endorsement request has been received. You will be updated as it progresses.</p>
                    {trackingId ? (
                        <p className="font16-b text-secondary mt-3 mb-0">
                            Tracking ID: {trackingId}
                        </p>
                    ) : null}
                    <div className={modalStyles.pEndorsmentList}>
                        <ul>
                            <li>
                                <em>
                                    <ListSeperator />
                                </em>
                                <i>
                                    <CheckIcon />
                                </i>
                                <div>
                                    <h5 className="font16-b text-secondary">Endorsement Submitted</h5>
                                    <p className="font14-m text-secondaryLight">Your request has been submitted</p>
                                </div>
                                <span className="font12-m">
                                    <i className="text-green">
                                        <ShieldFillIcon />
                                    </i>{" "}
                                    Completed
                                </span>
                            </li>
                            <li>
                                <em>
                                    <ListSeperator />
                                </em>
                                <i>
                                    <StarFloatIcon />
                                </i>
                                <div>
                                    <h5 className="font16-b">Endorsement Under Review</h5>
                                    <p className="font14-m text-secondaryLight">Our team is reviewing your request</p>
                                </div>
                                <span className="font12-m">
                                    <i className="text-green">
                                        <InstantIcon />
                                    </i>{" "}
                                    In Progress
                                </span>
                            </li>
                            <li>
                                <i>
                                    <ShieldFillIcon />
                                </i>
                                <div>
                                    <h5 className="font16-b">Receive Updated Policy</h5>
                                    <p className="font14-m text-secondaryLight">We will share the updated policy once the endorsement is approved</p>
                                </div>
                                {/* <span className="font12-m text-gray-light">
                    <i>
                      <RefreshIcon />
                    </i>{" "}
                    2-7 Days
                  </span> */}
                            </li>
                        </ul>
                    </div>
                </div>
                <div className={`justify-content-end ${modalStyles.modalFooter}`}>
                     <ButtonItemV3   
                        title="Close"
                        variante="ghost"
                        size="medium"
                        onClick={handleClose}
                        className="w-auto"
                    />
                    <ButtonItem
                        label="File Another Claim"
                        variant="outline"
                        size="medium"
                        onClick={actionClick}
                        className="w-auto"
                    />
                </div>
            </ContentModal>
        </>
    )
}
