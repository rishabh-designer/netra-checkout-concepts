import style from "./style.module.css";

export default function SectionHeading({
  customClass,
  heading,
  h1Heading,
  description,
  theme,
  size,
  variant,
  align,
}) {
  return (
    <div
      className={`${style.mainHdng} ${theme == "dark" && style.dark} ${
        size == "large" && style.large
      } ${size == "medium" && style.medium} ${size == "small" && style.small} ${
        variant == "black" && style.black
      } ${align == "left" && style.left} ${
        align == "right" && style.right
      } ${customClass}`}
    >
      {h1Heading ? (
        <h1 dangerouslySetInnerHTML={{ __html: h1Heading }}></h1>
      ) : (
        <h2 dangerouslySetInnerHTML={{ __html: heading }}></h2>
      )}
      {description ? <p>{description}</p> : null}
    </div>
  );
}
