import React, { useEffect } from "react";
import Head from "next/head";
import { sendFeedback } from "@/services/feedbackService";

import ThankYouFeedback from "@/component/v3/ThankYouFeedback";
import { validateEmail } from "@/utils";
import { useRouter } from "next/router";

export default function FeedbackSubmission() {
  const router = useRouter();
  useEffect(() => {
    (async () => {
      // Add at top of the file/component:
      // import { useRouter } from 'next/router';
      // const router = useRouter();

      if (!router?.isReady) return;

      const query = router.query;

      const questionOptions = [];
      let userId = "";
      let userEmail = "";
      let feedBackType = "";

      Object.entries(query).forEach(([key, value]) => {
        const v = Array.isArray(value) ? value[0] : value;
        if (key === "clientId" || key === "userId") userId = v;
        else if (key === "userEmail") userEmail = v;
        else if (key === "feedBackType") feedBackType = v;
        else {
          questionOptions.push({
            questionId: key,
            answerId: v,
            answerText: "",
          });
        }
      });

      if (validateEmail(userEmail)) {
        const body = {
          userId,
          userEmail,
          feedBackType,
          questionOptions,
        };

        await sendFeedback({ body });
      }
    })();
  }, [router?.isReady]);

  return (
    <>
      <Head>
        <title>Thankyou for Feedback | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <ThankYouFeedback />
    </>
  );
}
