import type { LoginContent } from "@netra/types/productPage";

/** Copy for the login popup, used by the navbar Login and the Quotes page number check. */
export const mockLoginContent: LoginContent = {
  title: "Welcome Back",
  backLabel: "Back",
  closeLabel: "Close",
  prefix: "+91",
  phoneLabel: "Verify Phone Number",
  phoneTooltip: "The number registered on your BimaKavach account. We'll send a one-time code to it.",
  phoneBlocked: "Enter your 10-digit phone number",
  sendLabel: "Send OTP",
  otpLabel: "Verify OTP",
  otpTooltip: "The 6-digit code we sent to your phone.",
  otpBlocked: "Enter the 6-digit code",
  verifyLabel: "Verify OTP",
  note: "It’s been a while since you last logged in. Verify your Registered Phone Number so that we can verify that it’s you.",
  resendLabel: "Resend OTP",
};
