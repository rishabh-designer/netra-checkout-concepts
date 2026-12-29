import style from "./style.module.css";

export default function ProgressBar(props) {
  const { error, currentBar = 0 } = props;

  return (
    <div className={`${style.prgrssBarCol} ${error === true ? style.prgrssBarErrCol : ''}`}>
      <div
        className={`${style.bar} ${currentBar >= 1 ? style.filled : ""} ${
          currentBar > 1 ? style.previouslyFilled : ""
        }`}
      ></div>
      <div
        className={`${style.bar} ${currentBar >= 2 ? style.filled : ""} ${
          currentBar > 2 ? style.previouslyFilled : ""
        }`}
      ></div>
      <div
        className={`${style.bar} ${currentBar >= 3 ? style.filled : ""} ${
          currentBar > 3 ? style.previouslyFilled : ""
        }`}
      ></div>
      <div
        className={`${style.bar} ${currentBar >= 4 ? style.filled : ""}`}
      ></div>
    </div>
  );
}
