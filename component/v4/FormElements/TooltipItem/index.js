import React from "react";

import { OverlayTrigger, Tooltip } from "react-bootstrap";

import TooltipIcon from "@/component/v4/Icons/TooltipIcon";

export default function TooltipItem({ text }) {
    return (
        <OverlayTrigger
            placement="top"
            overlay={<Tooltip>{text}</Tooltip>}
        >
            {({ ref, ...triggerHandler }) => (
                <i ref={ref} className="tooltipIcon" {...triggerHandler}>
                    <TooltipIcon />
                </i>
            )}
        </OverlayTrigger>
    );
}
