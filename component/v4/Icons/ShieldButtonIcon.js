import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export default function ShieldButtonIcon() {
  return (
    <>
      <Image
        src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/btnShieldIcon.svg`}
        width={16}
        height={16}
        alt="Bima Salaah"
      />
    </>
  );
}
