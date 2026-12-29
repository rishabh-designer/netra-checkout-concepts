import ShieldIcon from "../Icons/ShieldIcon";
import style from "./style.module.css";

const List = ({ list, variant = "primary", allowAnimation = true }) => {
  return (
    <div className={style.riskPointGroup}>
      {list.map((item, index) => (
        <div className={style.point} key={index}>
          {list.length - 1 === index ? (
            <ShieldIcon
              fill={
                variant === "secondary"
                  ? "#00ab82"
                  : variant === "violet"
                  ? "#B892FF"
                  : "#1869F4"
              }
            />
          ) : (
            <ListIcon
              fill={
                variant === "secondary"
                  ? "#00ab82"
                  : variant === "violet"
                  ? "#B892FF"
                  : undefined // You might want to add a default color here if needed
              }
            />
          )}
          <div
            className={`${style.pointData} ${variant === "secondary" && style.secondaryPointData} ${variant === "violet" && style.violetPointData}`}
          >
            <h4>{item.title}</h4>
            <p
              className={`${
                allowAnimation ? style.animation : style.descriptionDefaultStyle
              }`}
            >
              {item.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

const ListIcon = ({ fill }) => (
  <svg
    width="21"
    height="22"
    viewBox="0 0 12 15"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M6.01279 0.660156C6.17189 0.660156 6.28074 0.772267 6.33099 0.968462C6.49009 1.57573 6.64082 2.183 6.79992 2.79027C7.31909 4.69615 8.44117 5.91069 10.141 6.47125C10.6602 6.63941 11.1794 6.79824 11.6985 6.9664C11.8995 7.0318 12 7.15325 12 7.33076C12 7.50827 11.8995 7.62038 11.6985 7.68578C11.0956 7.88198 10.4844 8.05014 9.88982 8.27436C8.27369 8.88163 7.23535 10.1242 6.76642 11.9553C6.61569 12.5346 6.47334 13.1138 6.32261 13.6931C6.264 13.9079 6.15514 14.0201 6.00441 14.0201C5.85368 14.0201 5.73645 13.9079 5.67784 13.6931C5.50199 13.0111 5.35126 12.329 5.15029 11.6564C4.62275 9.89997 3.55091 8.76018 1.9599 8.21831C1.40724 8.03146 0.846197 7.86329 0.285157 7.68578C0.100935 7.62973 -0.00792321 7.48959 0.000450518 7.32142C0.000450518 7.15325 0.100935 7.0318 0.285157 6.9664C0.946682 6.75152 1.61658 6.58336 2.26136 6.31242C3.80212 5.67713 4.78185 4.45325 5.22566 2.69684C5.37638 2.1176 5.51874 1.53836 5.66946 0.959119C5.71971 0.762925 5.84531 0.660156 5.99604 0.660156L6.01279 0.660156Z"
      fill={fill || "#1869F4"}
    />
  </svg>
);

export default List;
