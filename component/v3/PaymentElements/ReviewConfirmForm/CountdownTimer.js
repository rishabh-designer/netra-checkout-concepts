import Link from "next/link";
import React, { useEffect, useState } from "react";

const CountdownTimer = ({ onResend, autoResetAfterResend = false }) => {
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (timeLeft <= 0) {
      setExpired(true);
      return;
    }

    const timerId = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const min = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const sec = (seconds % 60).toString().padStart(2, "0");
    return `${min}:${sec}`;
  };

  const handleResend = () => {
    onResend?.(); // Trigger OTP resend logic

    if (autoResetAfterResend) {
      setTimeLeft(300); // Reset timer
      setExpired(false);
    }
  };

  return (
    <span>
      {expired ? (
        <>
          Did not receive the OTP?{" "}
          <button
            type="button"
            className="text-blue text-decoration-underline bg-transparent border-0 p-0"
            onClick={handleResend}
            style={{ cursor: "pointer" }}
          >
            Resend OTP
          </button>
        </>
      ) : (
        <><br/>It is valid for {formatTime(timeLeft)}</>
      )}
    </span>
  );
};

export default CountdownTimer;
