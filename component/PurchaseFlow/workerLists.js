import { getCityList, getPincodeList } from "@/services/wcService";

/** WC risk location lists and ICICI's optional covers, shared by the classic and new checkout's Project step. */

export const DEFAULT_ICICI_COVERS = {
  cashlessFacility: false,
  occupationalDiseaseCover: false,
  subContractorCoverage: false,
  compressedAirDiseaseExtensionCover: false,
  terrorismCover: false,
};

export const ICICI_COVER_OPTIONS = [
  ["cashlessFacility", "Cashless facility"],
  ["occupationalDiseaseCover", "Occupational disease cover"],
  ["subContractorCoverage", "Sub-contractor coverage"],
  ["compressedAirDiseaseExtensionCover", "Compressed air disease extension"],
  ["terrorismCover", "Terrorism cover"],
];

/** A state's cities and districts, by name. */
export const loadCities = async (stateCode) => {
  const res = await getCityList(stateCode);
  return [...res].sort((a, b) => a.city_district_name.localeCompare(b.city_district_name));
};

/** A city's pincodes, each once, in order. */
export const loadPincodes = async (cityCode) => {
  const res = await getPincodeList(cityCode);
  return res
    .filter((item, index, self) => index === self.findIndex((t) => t.pincode === item.pincode))
    .sort((a, b) => String(a.pincode).localeCompare(String(b.pincode)));
};
