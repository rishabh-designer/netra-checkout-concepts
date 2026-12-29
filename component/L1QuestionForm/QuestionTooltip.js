import { useContext, useEffect, useState } from "react";
import { NEXT_IMAGE_BASE_URL } from '@/utils';
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import Image from "next/image";

const QuestionTooltip = ({ text }) => {
  return (
    <OverlayTrigger placement="top" overlay={<Tooltip>{text}</Tooltip>}>
      {({ ref, ...triggerHandler }) => (
        <i className="tooltipIcon" {...triggerHandler}>
          <Image
            ref={ref}
            src={`https://${NEXT_IMAGE_BASE_URL}/v3/icons/tooltipIcon.svg`}
            width="15"
            height="15"
            alt="Remark Icon"
          />
        </i>
      )}
    </OverlayTrigger>
  );
};
export default QuestionTooltip;
