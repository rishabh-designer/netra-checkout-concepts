import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export default function ShieldIcon() {
  return (
    <>
      <Image
        src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/shieldLargeIcon.svg`}
        width={24}
        height={24}
        alt="Shield Icon"
      />
    </>
  );
}
