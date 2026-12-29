import Image from "next/image";
import style from "./style.module.css";

const ReviewCard = ({ review, name, image, companyName, rating = 4.8 }) => {
  function getRandomHexColor() {
    let randomNumber = Math.floor(Math.random() * 16777215);
    let hexColor = randomNumber.toString(16);
    return `#${hexColor.padStart(6, "0")}50`;
  }
  return (
    <div className={`${style.reviewCard} `}>
      <QuotesIcon />
      <p className={style.ellipsis}>{review}</p>
      <div className="d-flex gap-2">
        <div
          className={style.nameImage}
          //style={{ backgroundColor: getRandomHexColor() }}
        >
          {/*{name[0]}*/}
          <Image
            src={image}
            alt={name}
            width={50}
            height={50}
            loading="lazy"
          />
        </div>
        <div>
          <div className="d-flex align-items-center gap-2">
            <p className={`${style.googleReiverName} m-0`}>{name}</p>
            <GoogleRating rating={rating} />
          </div>
          <p className={style.googleCompanyName}>{companyName}</p>
        </div>
      </div>
    </div>
  );
};

export default ReviewCard;

const GoogleRating = ({ rating }) => (
  <div className={style.googleRatingCard}>
    <GoogleIcon />
    <span className={style.googleRating}>
      {rating}
      <StarIcon />
    </span>
  </div>
);

const GoogleIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    x="0px"
    y="0px"
    width="12"
    height="12"
    viewBox="0 0 48 48"
  >
    <path
      fill="#FFC107"
      d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
    ></path>
    <path
      fill="#FF3D00"
      d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
    ></path>
    <path
      fill="#4CAF50"
      d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
    ></path>
    <path
      fill="#1976D2"
      d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
    ></path>
  </svg>
);

const StarIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 10 10"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M4.64537 0.959412C4.74933 0.639448 5.20199 0.639449 5.30596 0.959413L6.14547 3.54317C6.19196 3.68626 6.32531 3.78314 6.47576 3.78314H9.19249C9.52892 3.78314 9.6688 4.21365 9.39662 4.4114L7.19874 6.00825C7.07702 6.09668 7.02609 6.25344 7.07258 6.39653L7.9121 8.98029C8.01606 9.30025 7.64985 9.56632 7.37767 9.36857L5.17979 7.77172C5.05807 7.68329 4.89325 7.68329 4.77153 7.77172L2.57365 9.36857C2.30148 9.56632 1.93526 9.30025 2.03923 8.98029L2.87874 6.39653C2.92523 6.25344 2.8743 6.09668 2.75258 6.00825L0.554703 4.4114C0.282525 4.21365 0.422407 3.78314 0.758837 3.78314H3.47556C3.62601 3.78314 3.75936 3.68626 3.80585 3.54317L4.64537 0.959412Z"
      fill="#FFB400"
    />
  </svg>
);

const QuotesIcon = () => (
  <svg
    width="15"
    height="13"
    viewBox="0 0 15 13"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M0.418602 12.7073C0.370956 12.4056 0.323311 12.0244 0.275666 11.5638C0.228021 11.1033 0.204198 10.603 0.204198 10.063C0.204198 8.2525 0.450365 6.58492 0.942699 5.06027C1.43503 3.53562 2.245 2.09832 3.37261 0.748374L6.08839 1.55834C5.34194 2.76536 4.79402 4.04384 4.44463 5.39379C4.09523 6.72785 3.92053 8.2128 3.92053 9.84862C3.92053 10.341 3.93641 10.8174 3.96817 11.278C3.99994 11.7385 4.03964 12.215 4.08729 12.7073H0.418602ZM8.423 12.7073C8.37536 12.4056 8.32771 12.0244 8.28007 11.5638C8.23242 11.1033 8.2086 10.603 8.2086 10.063C8.2086 8.2525 8.45477 6.58492 8.9471 5.06027C9.43944 3.53562 10.2494 2.09832 11.377 0.748374L14.0928 1.55834C13.3622 2.76536 12.8143 4.04384 12.449 5.39379C12.0996 6.72785 11.9249 8.2128 11.9249 9.84862C11.9249 10.341 11.9408 10.8174 11.9726 11.278C12.0043 11.7385 12.044 12.215 12.0917 12.7073H8.423Z"
      fill="#D6DBEA"
    />
  </svg>
);

