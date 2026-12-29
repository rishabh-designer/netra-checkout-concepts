import style from "./style.module.css";

export default function SpinnerLoader({ variant = "dark" }) {
    return (
        <span className={`${style.loader} ${variant === "white" ? style.loaderWhite : ""}`}></span>
    );
}
