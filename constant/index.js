export const SUPPORT_PHONE = "9036554785";
export const SUPPORT_PHONE_DISPLAY = "+91-90365-54785";
export const SUPPORT_PHONE_LINK = `tel:+91${SUPPORT_PHONE}`;
export const SUPPORT_WHATSAPP_LINK = `https://wa.me/91${SUPPORT_PHONE}`;

export const DOCUMENT_TYPE = {
  AADHAR_CARD: "aadhar-card",
  DRIVING_LICENSE: "driving-license",
  PASSPORT: "passport",
  VOTER_ID: "voter-id",
};

export const getDocumentType = (type) => {
  switch (type) {
    case DOCUMENT_TYPE.AADHAR_CARD:
      return "Aadhaar Card";
    case DOCUMENT_TYPE.DRIVING_LICENSE:
      return "Driving License";
    case DOCUMENT_TYPE.PASSPORT:
      return "Passport";
    case DOCUMENT_TYPE.VOTER_ID:
      return "Voter ID";
  }
};

export const documentsTypeOptions = [
  { name: "AADHAAR CARD", value: "aadhar-card" },
  { name: "DRIVING LICENSE", value: "driving-license" },
  { name: "PASSPORT", value: "passport" },
  { name: "VOTER ID", value: "voter-id" },
];

export const salutationOptions = [
  { value: "Mr", name: "MR" },
  // { value: "Ms", name: "MS" },
  { value: "Mrs", name: "MRS" },
  { value: "Miss", name: "MS" },
  // { value: "Dr", name: "Dr" },
];

export const genderOptions = [
  { value: "Male", name: "MALE" },
  { value: "Female", name: "FEMALE" },
  { value: "Transgender", name: "TRANSGENDER" },
];

export const maritalStatusOptions = [
  { value: "Single", name: "SINGLE" },
  { value: "Married", name: "MARRIED" },
  { value: "Divorced", name: "DIVORCED" },
  { value: "Separated", name: "SEPARATED" },
];

export const occupationOptions = [
  { name: "Software Professional", value: "Software Professional" },
  { name: "Supervisor", value: "Supervisor" },
  { name: "Clerical", value: "Clerical" },
  { name: "Salesperson", value: "Salesperson" },
  { name: "Self employed Professional", value: "Self employed Professional" },
  {
    name: "Businessman/Industrialist Large Scale",
    value: "Businessman/Industrialist Large Scale",
  },
  {
    name: "Businessman/Industrialist Medium Scale",
    value: "Businessman/Industrialist Medium Scale",
  },
  {
    name: "Businessman/Industrialist Small Scale",
    value: "Businessman/Industrialist Small Scale",
  },
  { name: "Shop owner", value: "Shop owner" },
  { name: "Student", value: "Student" },
  { name: "Not working", value: "Not working" },
  { name: "Housewife", value: "Housewife" },
  { name: "Advocate / Lawyer", value: "Advocate / Lawyer" },
  { name: "Chartered Accountants", value: "Chartered Accountants" },
  { name: "Labourer", value: "Labourer" },
  { name: "Others", value: "Others" },
  { name: "Retired", value: "Retired" },
  { name: "Farming", value: "Farming" },
  { name: "Service", value: "Service" },
  { name: "Politically Exposed Person", value: "Politically Exposed Person" },
];
