import { Fragment } from "react";
import styles from "./Highlight.module.css";

export interface HighlightProps {
  /** Highlighted parts go in square brackets, e.g. "Get [₹10 Crore] Cover". */
  text: string;
}

function lines(text: string, key: number) {
  return text.split("\n").map((line, j) => (
    <Fragment key={`${key}-${j}`}>
      {/* Keep a space so the text still reads right if CSS hides the <br>. */}
      {j > 0 && (
        <>
          {" "}
          <br />
        </>
      )}
      {line}
    </Fragment>
  ));
}

/** Renders [bracketed] parts in brand purple and "\n" as line breaks. */
export function Highlight({ text }: HighlightProps) {
  return (
    <>
      {text.split(/\[([^\]]*)\]/).map((part, i) =>
        i % 2 ? (
          <span key={i} className={styles.mark}>
            {part}
          </span>
        ) : (
          <Fragment key={i}>{lines(part, i)}</Fragment>
        ),
      )}
    </>
  );
}
