import Image from "next/image";

// Figma 926-21752 — red cross badge
export default function PaymentFailedIcon() {
  return (
    <Image
      src="/images/v4/icons/paymentFailedIcon.png"
      width={120}
      height={120}
      alt="Payment failed"
      priority
    />
  );
}
