import type { ContentOverlay } from "@/lib/overlay";
import type { FieldTips } from "@/types/fieldTips";

/** Fire over the field tooltips (src/mocks/fieldTips.ts): the live flow's. */
export const fireFieldTipsOverlay: ContentOverlay<FieldTips> = {
  existingPolicy: "Whether you already hold a Fire Insurance policy with any insurer",
  propertyType: "The type of building or office",
  ownership: "Whether you own or rent the property",
  buildingValue: "Cost of rebuilding the structure, excluding land",
  contentValue: "Total value of office or shop contents for insurance coverage",
  stockValue: "Total value of stock for insurance coverage",
  district: "The district where your building is present",
  pincode: "The pincode where your building is present",
  claims: "Past claims or situations that caused damage",
};
