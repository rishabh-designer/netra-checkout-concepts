import Image from "next/image";

// Figma 926-20292 — green check badge
export default function PaymentSuccessIcon() {
  return (
    <Image
      src="/images/v4/icons/paymentSuccessIcon.png"
      width={120}
      height={120}
      alt="Payment successful"
      priority
    />
  );
}
