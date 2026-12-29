import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export default function ShieldWhiteIcon() {
  return (
    <>
      <Image
        src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/ShieldWhiteIcon.svg`}
        width={21}
        height={21}
        alt="Shield Icon"
      />
    </>
  );
}
