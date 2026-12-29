import style from "./style.module.css";

export default function SectionSubHeader({ heading, description }) {
  return (
    <div>
      <h2
        className={style.heading}
        dangerouslySetInnerHTML={{ __html: heading }}
      >
      </h2>
      <p className={style.description}>{description}</p>
    </div>
  );
}
