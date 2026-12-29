import type { MailQuotesSentContent } from "@netra/types/quotesPage";
import { DitherVideo } from "@netra/components/ui/DitherVideo";
import styles from "./MailQuotesSent.module.css";

export interface MailQuotesSentProps {
  content: MailQuotesSentContent;
  /** Other copy over the same picture (Case B's "sent to your WhatsApp"). */
  copy?: { title: string; body: string };
}

/**
 * MailQuotesSent — Mail Quotes' last step (Figma 2109:23779): a looping,
 * dithered video behind the quotes card and the envelope folder, then
 * "Quotes sent to your Email".
 * Usage: <MailQuotesSent content={mailQuotes.sent} />
 */
export function MailQuotesSent({ content, copy = content }: MailQuotesSentProps) {
  return (
    <div className={styles.sent}>
      {/* 2109:24772: the video, its Dither and Lens Distortion as in Figma. */}
      <div className={styles.stage}>
        <DitherVideo
          className={styles.video}
          src={content.videoSrc}
          poster={content.posterSrc}
          width={440}
          height={247}
          pixelSize={2}
          levels={5}
          brightness={102}
          contrast={1.04}
          aberration={1}
        />
        <span className={styles.tint} aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element -- decorative export from Figma */}
        <img className={styles.card} src={content.cardSrc} alt="" width={342} height={128} />
        {/* eslint-disable-next-line @next/next/no-img-element -- decorative export from Figma */}
        <img className={styles.folder} src={content.folderSrc} alt="" width={87} height={90} />
        <span className={styles.fade} aria-hidden />
      </div>
      <div className={styles.copy}>
        <h2 className={styles.title}>{copy.title}</h2>
        <p className={styles.body}>{copy.body}</p>
      </div>
    </div>
  );
}
