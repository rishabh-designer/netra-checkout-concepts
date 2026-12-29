import React, {
  useEffect,
  useState,
  useRef,
  useLayoutEffect,
} from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import { Modal, ProgressBar } from "react-bootstrap";
import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";
import style from "./style.module.css";

export default function InsurerLoaderPopup({
  show,
  handleClose,
  title = "Loading… This May Take a Few Seconds",
  description = "Please stay on this page while it loads. Do not close or refresh.",
  steps,
}) {
  const [progress, setProgress] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const listRef = useRef(null);
  const { isSoleProprietor, isSoleHaveGST } = usePurchaseFlow();
  
  const defaultSteps = [
    "Reviewing Primary Details",
    "Reviewing Project Details",
    "Reviewing KYC Details",
     isSoleProprietor && !isSoleHaveGST
              ? "Reviewing Sole Proprietor Details"
              : "Reviewing Company Details",
    "Almost Done!",
    "Payment Link Ready!",
  ];
  
  const loaderSteps = Array.isArray(steps) && steps.length > 0 ? steps : defaultSteps;

  // Progress and step change simulation
  useEffect(() => {
    let interval = null;

    if (show) {
      setProgress(0);
      setActiveStep(0);

      const targetProgress = 70;
      const duration = 20000; // 20 sec
      const intervalTime = 100;
      const increment = 1;
      const stepThreshold = targetProgress / loaderSteps.length;

      interval = setInterval(() => {
        setProgress((prev) => {
          const next = prev + increment;

          const newStep = Math.min(
            Math.floor(next / stepThreshold),
            loaderSteps.length - 1
          );
          setActiveStep(newStep);

          if (next >= targetProgress) {
            clearInterval(interval);
            return targetProgress;
          }
          return next;
        });
      }, intervalTime);
    }

    return () => clearInterval(interval);
  }, [loaderSteps.length, show]);

  // Center active step
  // run on every activeStep change (already there)
  useEffect(() => {
    if (!listRef.current) return;

    requestAnimationFrame(() => {
      centerActiveLi();
    });
  }, [activeStep]);

  useLayoutEffect(() => {
    if (show && listRef.current) {
      centerActiveLi();
    }
  }, [show]);

  const centerActiveLi = () => {
    const ul = listRef.current;
    if (!ul) return;
    const container = ul.parentElement;
    const lis = ul.querySelectorAll("li");
    if (lis.length === 0 || !lis[activeStep]) return;

    const containerWidth = container.offsetWidth;
    const firstLi = lis[0];
    const lastLi = lis[lis.length - 1];

    const liStyle = window.getComputedStyle(firstLi);
    const marginLeft = parseFloat(liStyle.marginLeft);
    const marginRight = parseFloat(liStyle.marginRight);

    const startPadding =
      containerWidth / 2 - firstLi.offsetWidth / 2 - marginLeft;
    const endPadding =
      containerWidth / 2 - lastLi.offsetWidth / 2 - marginRight;

    ul.style.paddingLeft = `${startPadding}px`;
    ul.style.paddingRight = `${endPadding}px`;

    const activeLi = lis[activeStep];
    const activeRect = activeLi.offsetLeft;
    const activeWidth = activeLi.offsetWidth;
    const offset = activeRect - (containerWidth / 2 - activeWidth / 2);

    ul.style.transform = `translateX(-${offset}px)`;
  };

  return (
    <Modal
      show={show}
      centered
      backdrop="static"
      keyboard={false}
      size="md"
      className={style.insurerLdrPopup}
    >
      <Modal.Body>
        <div className={style.insurerLdrHdr}>
          <h4 className="font20-b" style={{ color: "#4100CF" }}>
            {title}
          </h4>
          <p className="font16-m text-secondaryLight m-0">
            {description}
          </p>
        </div>

        <div className={style.insurerLdrBdy}>
          {/* Progress Steps */}
          <div className={style.stepsContainer}>
            <div className={style.insurerLdrIcon}>
              <i>
                <Image
                  src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/shieldPrimaryIcon.svg`}
                  width={52}
                  height={52}
                  alt="BimaKavach Shield Icon"
                />
              </i>
            </div>

            <div className={style.stepsList}>
              <ul ref={listRef}>
                {loaderSteps.map((step, index) => {
                  const isActivated = activeStep > index;
                  const isActive = activeStep === index;

                  const classNames = [
                    isActivated ? style.activated : "",
                    isActive ? style.active : "",
                  ]
                    .join(" ")
                    .trim();

                  return (
                    <li key={index} className={classNames}>
                      <span>
                        <i>
                          {isActivated && <CheckIcon />}
                          {isActive && <LoaderIcon />}
                        </i>
                        <p
                          className={`font16-m text-secondary ${
                            isActive ? style.animatedText : ""
                          }`}
                        >
                          {step}
                        </p>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>

        <div className={style.insurerLdrFtr}>
          <p className="font14-m text-secondaryLight m-0">
            Page Loading...{" "}
            <span className="font14-b text-secondary">{progress}%</span>
          </p>
          <ProgressBar className={style.insurerLdrPrgrss} now={progress} />
        </div>
      </Modal.Body>
    </Modal>
  );
}

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0 8C0 3.58172 3.58172 0 8 0C12.4183 0 16 3.58172 16 8C16 12.4183 12.4183 16 8 16C3.58172 16 0 12.4183 0 8ZM11.8402 6.02206C12.0533 5.80905 12.0533 5.46368 11.8402 5.25067C11.6272 5.03766 11.2819 5.03766 11.0689 5.25067L6.72727 9.59225L4.93115 7.79612C4.71814 7.58311 4.37277 7.58311 4.15976 7.79612C3.94675 8.00914 3.94675 8.3545 4.15976 8.56751L6.34158 10.7493C6.55459 10.9623 6.89995 10.9623 7.11297 10.7493L11.8402 6.02206Z"
        fill="currentColor"
      />
    </svg>
  );
}

function LoaderIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 50 50"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <circle
        cx="25"
        cy="25"
        r="20"
        fill="none"
        stroke="#EEE"
        strokeWidth="5"
      />
      <circle
        cx="25"
        cy="25"
        r="20"
        fill="none"
        stroke="#4100CF"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="94.25,31.42"
        strokeDashoffset="0"
      >
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 25 25"
          to="360 25 25"
          dur="1s"
          repeatCount="indefinite"
        />
      </circle>
    </svg>
  );
}
