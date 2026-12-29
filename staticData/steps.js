import Image from "next/image";
import style from "@/assets/css/tour.module.css";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const steps = [
  // {
  //   selector: "#noOfQuotes",
  //   content: () => (
  //     <div className={style.topBorder}>
  //       <div className={style.heading}>Number Of Quotes</div>
  //       <div className={style.subheading}>
  //         This is where you can find number of pendding quotes you’ve requested.
  //       </div>
  //     </div>
  //   ),
  //   // position: 'top' | 'right' | 'bottom' | 'left' | 'center' | [number, number]
  // },
  // {
  //   selector: "#noOfPolicies",
  //   content: () => (
  //     <div className={style.topBorder}>
  //       <div className={style.heading}>Number Of Policies</div>
  //       <div className={style.subheading}>
  //         This is where you can find Number of all active Policies.
  //       </div>
  //     </div>
  //   ),
  //   // actionAfter: () => document.getElementById("noOfQuotes_btn").click(),
  // },
  // {
  //   selector: "#noOfPendingDeclarations",
  //   content: () => (
  //     <div className={style.topBorder}>
  //       <div className={style.heading}>Number Of Pending Declaration</div>
  //       <div className={style.subheading}>
  //         This is where you can find Number of all Pending Declaration Uploads.
  //       </div>
  //     </div>
  //   ),
  //   actionAfter: () => document.getElementById("noOfQuotes_btn").click(),
  // },
  {
    selector: "#buinessSelect",
    content: () => (
      <div className={style.topBorder}>
        <div className={style.heading}>Business Filter</div>
        <div className={style.subheading}>
          To managing policies for multiple business entities efficiently,
          filter it out.
        </div>
      </div>
    ),
  },
  {
    selector: "#YourQuotes",
    content: () => (
      <div className={style.topBorder}>
        <div className={style.heading}>Your Quotes</div>
        <div className={style.subheading}>
          This is where you can find all the quotes you’ve requested.
        </div>
      </div>
    ),
  },
  {
    selector: "#Policies",
    content: () => (
      <div className={style.topBorder}>
        <div className={style.heading}>Your Policies</div>
        <div className={style.subheading}>
          This is where you can find and manage all the policies you’ve
          purchased.
        </div>
      </div>
    ),
  },
  {
    selector: "#Claims",
    content: () => (
      <div className={style.topBorder}>
        <div className={style.heading}>Your Claims</div>
        <div className={style.subheading}>
          This is where you can add and manage previously raised claims.
        </div>
      </div>
    ),
  },
  {
    selector: "#Requests",
    content: () => (
      <div className={style.topBorder}>
        <div className={style.heading}>Your Requests</div>
        <div className={style.subheading}>
          This is where you can add and manage previously raised requests.
        </div>
      </div>
    ),
  },
  {
    selector: "#ShopCoverages",
    content: () => (
      <div className={style.topBorder}>
        <div className={style.heading}>Your Shopping</div>
        <div className={style.subheading}>
          Here, you can shop for all sorts of insurance products
        </div>
      </div>
    ),
  },
  {
    selector: "#Support",
    content: () => (
      <div className={style.topBorder}>
        <div className={style.heading}>Your Support</div>
        <div className={style.subheading}>
          Need more help? Reach out to our experts to stay shielded and secure.
        </div>
      </div>
    ),
  },
  // {
  //   selector: "#Products",
  //   content: () => (
  //     <div className={style.topBorder}>
  //       <div className={style.heading}>Business Filter</div>
  //       <div className={style.subheading}>
  //         To managing policies for multiple business entities efficiently,
  //         filter it out.
  //       </div>
  //     </div>
  //   ),
  // },
];

export function Badge({ children }) {
  return null;
  //   (
  //     <components.Badge
  //       styles={{
  //         badge: (base) => ({
  //           ...base,
  //           boxShadow: "none",
  //           backgroundColor: "transparent",
  //           color: "#B4BDD3",
  //           fontSize: 15,
  //           top: 10,
  //           left: 20,
  //         }),
  //       }}
  //     >
  //       {children}
  //     </components.Badge>
  //   );
}

export function Content({
  content,
  setCurrentStep,
  transition,
  isHighlightingObserved,
  currentStep,
  setIsOpen,
}) {
  return (
    <div id="tourContent" className="pt-4 relative">
      <div
        onClick={() => setIsOpen(false)}
        style={{
          position: "absolute",
          right: 25,
          top: 15,
          cursor: "pointer",
          color: "#071639",
        }}
      >
        Skip
      </div>
      {typeof content === "function" ? content() : content}
    </div>
  );
}

export function Close({ onClick }) {
  return null;
}

export function Navigation({
  styles,
  setCurrentStep,
  steps,
  currentStep,
  disableDots,
  nextButton,
  prevButton,
  setIsOpen,
  hideButtons,
  hideDots,
  disableAll,
  rtl,
  Arrow,
}) {
  const isLastStep = currentStep === steps.length - 1;
  return (
    <div className="flex row">
      {steps.length > 1 && (
        <div
          className="col"
          onClick={() => {
            currentStep > 0 && setCurrentStep((s) => s - 1);
          }}
        >
          <Image
            src={`https://${NEXT_IMAGE_BASE_URL}/icons/left-arrow-blue.svg`}
            width={45}
            height={45}
            alt='Left Arrow Blue'
            className={style.pointer}
          />
        </div>
      )}
      <div
        className={`col ${style.end}`}
        onClick={() => {
          if (isLastStep) {
            setIsOpen(false);
          } else {
            setCurrentStep((s) => s + 1);
          }
        }}
      >
        {isLastStep ? (
          <Image
            src={`https://${NEXT_IMAGE_BASE_URL}/icons/cross-blue.svg`}
            width={30}
            height={30}
            alt='Cross Blue'
            className={`${style.pointer}`}
          />
        ) : (
          <Image
            src={`https://${NEXT_IMAGE_BASE_URL}/icons/right-arrow-blue.svg`}
            width={45}
            height={45}
            alt='Right Arrow Blue'
            className={`${style.pointer}`}
          />
        )}
      </div>
    </div>
  );
}
