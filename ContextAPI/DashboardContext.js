import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { getUserPolicy } from "@/services/dashboardService";
import StateContext from "@/StateContext";

const DashboardContext = createContext();

const normalizePolicyList = (response) => {
  if (Array.isArray(response)) return response;

  const nestedList = response?.data ?? response?.policies ?? response?.results;
  return Array.isArray(nestedList) ? nestedList : [];
};

export const DashboardProvider = ({ children }) => {
  const pathname = usePathname();
  const { businessSelectValue, currentClientId, loadingData } =
    useContext(StateContext);
  const [allUserPolicyList, setAllUserPolicyList] = useState([]);
  const [isUserPolicyLoading, setIsUserPolicyLoading] = useState(true);
  const [loadedForUserId, setLoadedForUserId] = useState(null);

  const getPolicyCompanyId = (policy) =>
    policy?.companyDetails?.company_id ??
    policy?.companyDetails?.companyId ??
    policy?.companyDetails?.id ??
    policy?.company_id ??
    policy?.companyId;

  const userPolicyList = useMemo(() => {
    const selectedCompanyId = businessSelectValue?.value;
    if (!selectedCompanyId || selectedCompanyId === "0")
      return allUserPolicyList;
    return (
      allUserPolicyList.filter(
        (policy) =>
          String(getPolicyCompanyId(policy) ?? "") ===
          String(selectedCompanyId),
      ) || []
    );
  }, [allUserPolicyList, businessSelectValue?.value]);

  const fetchUserPolicy = useCallback(
    async (userId, companyId = "0", options = {}) => {
      const { force = false } = options || {};
      if (!force && loadedForUserId === userId && allUserPolicyList.length) {
        return;
      }
      setIsUserPolicyLoading(true);
      const policyList = await getUserPolicy({ userId, companyId });
      setAllUserPolicyList(normalizePolicyList(policyList));
      setLoadedForUserId(userId);
      setIsUserPolicyLoading(false);
    },
    [allUserPolicyList.length, loadedForUserId],
  );

  useEffect(() => {
    if (loadingData) return;
    if (pathname?.includes("dashboard") && currentClientId) {
      fetchUserPolicy(currentClientId, "0");
    }
  }, [currentClientId, fetchUserPolicy, loadingData, pathname]);

  return (
    <DashboardContext.Provider
      value={{
        userPolicyList,
        allUserPolicyList,
        fetchUserPolicy,
        isUserPolicyLoading,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export default DashboardContext;
