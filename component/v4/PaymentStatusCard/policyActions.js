import { popupOpenWithCheckingPermission } from "@/utils";
import { downloadFile } from "@/services/dashboardService";

export const POLICY_COPY_FILE = "policy-copy.pdf";
export const RISK_LETTER_FILE = "risk-held-letter.pdf";

/** Downloads a stored policy document as a file; opens it in a new tab if the download fails. */
export async function downloadPolicyDocument(path, fileName) {
  if (!path) return;
  let url = path;
  try {
    const res = await downloadFile(path);
    if (!res?.imageUrl) throw new Error("Policy download URL is unavailable");
    url = res.imageUrl;

    const fileResponse = await fetch(url);
    if (!fileResponse.ok) throw new Error("Unable to download policy document");
    const objectUrl = URL.createObjectURL(await fileResponse.blob());
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = fileName;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  } catch (error) {
    console.error("Failed to download policy document:", error);
    popupOpenWithCheckingPermission(url);
  }
}

/**
 * Link to sign the policy's mandate, or null when there is nothing to sign
 * (policy copy already issued, or product 7, which needs no mandate).
 */
export function mandateSignHref(policyDetails, productId) {
  if (policyDetails?.policyCopy || productId == 7) return null;
  return `/dashboard/policy-details?policyId=${policyDetails?.id}`;
}
