import { SUPPORT_PHONE_DISPLAY, SUPPORT_PHONE_LINK } from "@/constant";
import React, { useContext, useEffect, useMemo, useState } from "react";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import { useRouter } from "next/router";
import StateContext from "@/StateContext";
import { createSupportActionEvent } from "@/services/dashboardService";
import SupportContactModal from "@/component/new-components/SupportContactModal";

import SupportManagerCard from "./SupportManagerCard";
import SupportCard from "./SupportCard";
import SupportKnowledgeBaseUpcoming from "./SupportKnowledgeBaseUpcoming";
import SupportFaq from "./SupportFaq";
import SupportExpertList from "./SupportExpertList";
import { supportFaq } from "@/staticData/v4/supportFaq";

import styles from "./SupportSection.module.css";

const FALLBACK_MANAGER = {
  image: `https://${NEXT_IMAGE_BASE_URL}/v4/bk-experts/BkSupport_HimaniDoshi_Img.webp`,
  name: "Himani Doshi",
  role: "Your Relationship Manager",
  phone: SUPPORT_PHONE_DISPLAY,
};

const getRelationshipManagerData = (source) => {
  const relationshipManager =
    source?.user?.relationshipManager ||
    source?.relationshipManager ||
    source?.companyDetails?.user?.relationshipManager ||
    source?.company?.user?.relationshipManager ||
    null;

  if (!relationshipManager) return null;

  return {
    name: relationshipManager?.name || "",
    image: relationshipManager?.imageUrl || "",
    phone:
      relationshipManager?.mobile ||
      relationshipManager?.phone ||
      relationshipManager?.phoneNumber ||
      relationshipManager?.contactNumber ||
      "",
  };
};

export default function SupportSection({ openSupportModalToken = 0 }) {
  const router = useRouter();
  const { currentClient, currentClientDetails, businessSelectValue } =
    useContext(StateContext);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);

  useEffect(() => {
    if (openSupportModalToken > 0) {
      setIsSupportModalOpen(true);
    }
  }, [openSupportModalToken]);

  const relationshipManager = useMemo(() => {
    const resolvedManager =
      getRelationshipManagerData(currentClientDetails) ||
      getRelationshipManagerData(currentClient) ||
      null;

    const managerName = resolvedManager?.name || FALLBACK_MANAGER.name;

    return {
      name: managerName,
      image: resolvedManager?.image || FALLBACK_MANAGER.image,
      role: FALLBACK_MANAGER.role,
      phone: resolvedManager?.phone || FALLBACK_MANAGER.phone,
      body: `${managerName} is your go-to for anything around your policies, renewals, or claims. She's always here when you need support.`,
    };
  }, [businessSelectValue, currentClient, currentClientDetails]);

  const activeCompanyId = useMemo(() => {
    const selectedCompanyId = Number(businessSelectValue?.value);
    if (Number.isFinite(selectedCompanyId) && selectedCompanyId > 0) {
      return selectedCompanyId;
    }

    const fallbackCompanyId = Number(
      currentClientDetails?.companyId ||
        currentClientDetails?.company_id ||
        currentClient?.companyId ||
        currentClient?.company_id,
    );

    return Number.isFinite(fallbackCompanyId) && fallbackCompanyId > 0
      ? fallbackCompanyId
      : null;
  }, [businessSelectValue?.value, currentClient, currentClientDetails]);

  const logSupportCallClick = async (contactName, contactRole) => {
    try {
      await createSupportActionEvent({
        actionType: "call_now_clicked",
        actionSource: "support_page_phone_support",
        page: router.pathname,
        companyId: activeCompanyId,
        metaJson: {
          contactName,
          contactRole,
        },
      });
    } catch (error) {
      console.error("Failed to log support call event", error);
    }
  };

  const logSupportAction = async ({
    actionType,
    actionSource,
    scheduledDate = null,
    scheduledTimeSlot = null,
    metaJson = null,
  }) => {
    try {
      await createSupportActionEvent({
        actionType,
        actionSource,
        page: router.pathname,
        companyId: activeCompanyId,
        scheduledDate,
        scheduledTimeSlot,
        metaJson,
      });
    } catch (error) {
      console.error("Failed to log support action", error);
    }
  };

  return (
    <>
      <section className={styles.supportBlock}>
        <div className={styles.supportContainer}>
          <div className={styles.supportRow}>
            <div className={styles.supportCol}>
              <SupportManagerCard
                image={relationshipManager.image}
                name={relationshipManager.name}
                role={relationshipManager.role}
                body={relationshipManager.body}
                onCtaClick={() => setIsSupportModalOpen(true)}
              />
            </div>
            <div className={styles.supportCol}>
              <SupportKnowledgeBaseUpcoming />
              {/* <SupportCard
                title="Knowledge Base"
                description="Self-service resources and guides"
              >
                <SupportKnowledgeBase
                  items={[
                    {
                      type: "video",
                      title: "Collaborator Management",
                      description: "Learn how to add collaborators and manage your tasks",
                      ctaLabel: "Learn More",
                      onClick: () => router.push("/dashboard/support"),
                    },
                    {
                      title: "Policy Management",
                      description: "Updates, changes, and renewals",
                      ctaLabel: "Learn More",
                      onClick: () => router.push("/dashboard/support"),
                    },
                    {
                      title: "Billing & Payments",
                      description: "Payment methods and schedules",
                      ctaLabel: "Learn More",
                      onClick: () => router.push("/dashboard/support"),
                    },
                  ]}
                />
              </SupportCard> */}
            </div>
          </div>
          <div className={styles.supportRow}>
            <div className={styles.supportCol}>
              <SupportCard title="Know Your Dashboard">
                <SupportFaq supportFaq={supportFaq} />
              </SupportCard>
            </div>
            <div className={styles.supportCol}>
              <SupportCard
                title="Phone Support"
                description="Talk directly to our insurance experts"
              >
                <SupportExpertList
                  items={[
                    {
                      image: relationshipManager.image,
                      name: relationshipManager.name,
                      designation: relationshipManager.role,
                      href: `tel:${String(relationshipManager.phone).replace(/\s+/g, "")}`,
                      onClick: () =>
                        logSupportCallClick(
                          relationshipManager.name,
                          relationshipManager.role,
                        ),
                    },
                    {
                      image: `https://${NEXT_IMAGE_BASE_URL}/v4/bk-experts/BkSupport_ShrutiVishnoi_Img.webp`,
                      name: "Shruti Vishnoi",
                      designation: "VP - Customer Success",
                      href: SUPPORT_PHONE_LINK,
                      onClick: () =>
                        logSupportCallClick(
                          "Shruti Vishnoi",
                          "VP - Customer Success",
                        ),
                    },
                    {
                      image: `https://${NEXT_IMAGE_BASE_URL}/v4/bk-experts/BkSupport_TejasJain_Img.webp`,
                      name: "Tejas Jain",
                      designation: "Founder & CEO",
                      href: SUPPORT_PHONE_LINK,
                      onClick: () =>
                        logSupportCallClick("Tejas Jain", "Founder & CEO"),
                    },
                  ]}
                />
              </SupportCard>
            </div>
          </div>
        </div>
      </section>

      <SupportContactModal
        show={isSupportModalOpen}
        handleClose={() => setIsSupportModalOpen(false)}
        phoneNumber={relationshipManager.phone}
        onCallNow={async () => {
          await logSupportAction({
            actionType: "call_now_clicked",
            actionSource: "support_page_support_modal_call_now",
            metaJson: {
              contactName: relationshipManager.name,
              contactRole: relationshipManager.role,
            },
          });
        }}
        onScheduleSubmit={async ({ selectedDay, selectedTime }) => {
          await logSupportAction({
            actionType: "schedule_call_submitted",
            actionSource: "support_page_support_modal_schedule_call",
            scheduledDate: selectedDay?.date || null,
            scheduledTimeSlot: selectedTime || null,
            metaJson: {
              selectedDayLabel: selectedDay?.day || null,
              contactName: relationshipManager.name,
              contactRole: relationshipManager.role,
            },
          });
        }}
      />
    </>
  );
}
