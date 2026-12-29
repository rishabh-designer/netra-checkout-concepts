import style from "./style.module.css";

export default function SectionHeading({
  customClass,
  heading,
  h1Heading,
  description,
  theme,
  size,
  variant,
  fontWeight,
  align,
  children,
}) {
  const isHeadingString = typeof heading === "string";
  const isH1HeadingString = typeof h1Heading === "string";

  return (
    <div
      className={`${style.mainHdng} ${theme === "dark" && style.dark} ${size === "eLarge" && style.eLarge
        } ${size === "large" && style.large} ${size === "medium" && style.medium} ${size === "small" && style.small} ${size === "extraSmall" && style.extraSmall} ${variant === "black" && style.black
        } ${align === "left" && style.left} ${align === "right" && style.right
        } ${fontWeight === "normal" && style.normal} ${customClass || ""}`}
    >
      {h1Heading ? (
        isH1HeadingString ? (
          <h1 dangerouslySetInnerHTML={{ __html: h1Heading }} />
        ) : (
          <h1>{h1Heading}</h1>
        )
      ) : (
        isHeadingString ? (
          <h2 dangerouslySetInnerHTML={{ __html: heading }} />
        ) : (
          <h2>{heading}</h2>
        )
      )}
      {children}
      {description && <p className="fade-in">{description}</p>}
    </div>
  );
}