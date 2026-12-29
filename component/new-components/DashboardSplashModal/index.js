import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import ContentModal from "@/component/new-components/ContentModal";
import ButtonItem from "@/component/v3/Button";

import ArrowRight from "@/component/v3/Icons/ArrowRight";

import modalStyles from "@/component/new-components/ContentModal/style.module.css";
import style from "./style.module.css";

export default function DashboardSplashModal({
  show,
  onClose,
  userName = "User",
  imageUrl = "",
}) {
  const displayName = String(userName || "User").trim() || "User";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 1)
    .map((namePart) => namePart.charAt(0).toUpperCase())
    .join("");
  const resolvedImageUrl =
    typeof imageUrl === "string"
      ? imageUrl.trim()
      : imageUrl && typeof imageUrl === "object"
      ? imageUrl
      : null;

  const handleClose = () => {
    onClose?.();
  };

  return (
    <ContentModal
      show={show}
      // handleClose={handleClose}
      title="What’s New on Your Dashboard"
      description="A few thoughtful updates to make things easier"
      modalClassName={style.splashModal}
    >
      <div className={style.userMeta}>
        <p className="font14-m mb-0">{displayName}</p>
        <div className={style.userImageWrap}>
          {resolvedImageUrl ? (
            <Image
              src={resolvedImageUrl}
              width={20}
              height={20}
              alt={displayName}
              className={style.userImage}
              unoptimized
            />
          ) : (
            <span className={`${style.userImagePlaceholder} font14-b`}>
              {initials || "U"}
            </span>
          )}
        </div>
      </div>

      <div className={style.contentWrap}>
        <div className={style.heroState}>
          <span className={style.heroIconWrap}>
            <i>
              <Image
                src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/shieldPrimaryIcon.svg`}
                width={125}
                height={125}
                alt="Shield Icon"
              />
            </i>
          </span>
        </div>
      </div>

      <div className={`justify-content-end ${modalStyles.modalFooter}`}>
        <ButtonItem
          title="Okay!"
          variante="secondary"
          size="medium"
          rightIcon={<ArrowRight />}
          onClick={handleClose}
        />
      </div>
    </ContentModal>
  );
}
