/**
 * Validation utility functions
 */

/**
 * Check if a value is empty or contains only whitespace
 * @param {string} value - The value to check
 * @returns {boolean} - True if empty, false otherwise
 */
export const isEmpty = (value) => {
  return !value || value.trim() === "";
};

/**
 * Validate PAN number format (10 characters: 5 letters, 4 digits, 1 letter)
 * @param {string} pan - The PAN number to validate
 * @returns {boolean} - True if valid, false otherwise
 */
export const isValidPAN = (pan) => {
  if (!pan) return false;
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  return panRegex.test(pan.toUpperCase());
};

/**
 * Validate GST number format (15 characters)
 * @param {string} gst - The GST number to validate
 * @returns {boolean} - True if valid, false otherwise
 */
export const isValidGST = (gst) => {
  if (!gst) return false;
  // Basic GST format validation (15 characters)
  // More detailed validation could be added here if needed
  return (
    gst.length === 15 &&
    /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(
      gst.toUpperCase()
    )
  );
};

/**
 * Validate email format
 * @param {string} email - The email to validate
 * @returns {boolean} - True if valid, false otherwise
 */
export const isValidEmail = (email) => {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate phone number (10 digits)
 * @param {string} phone - The phone number to validate
 * @returns {boolean} - True if valid, false otherwise
 */
export const isValidPhone = (phone) => {
  if (!phone) return false;
  const phoneRegex = /^[0-9]{10}$/;
  return phoneRegex.test(phone);
};

/**
 * Validate numeric value
 * @param {string|number} value - The value to validate
 * @returns {boolean} - True if valid number, false otherwise
 */
export const isNumeric = (value) => {
  if (!value && value !== 0) return false;
  return !isNaN(value) && !isNaN(parseFloat(value));
};

/**
 * Validate pincode (6 digits)
 * @param {string} pincode - The pincode to validate
 * @returns {boolean} - True if valid, false otherwise
 */
export const isValidPincode = (pincode) => {
  if (!pincode) return false;
  return pincode.length === 6 && /^[0-9]{6}$/.test(pincode);
};

export const isValidAadhaar = (aadhaar) => {
  if (!aadhaar) return false;
  return aadhaar.length === 12 && /^[0-9]{12}$/.test(aadhaar);
};

export const isValidVoterID = (voterID) => {
  if (!voterID) return false;
  const voterIDRegex = /^[A-Z]{3}[0-9]{7}$/;
  return voterIDRegex.test(voterID.toUpperCase());
};

// DRIVING_LICENSE
export const isValidDrivingLicense = (dl) => {
  if (!dl) return false;
  // Allow exactly one space after 4 characters
  const dlRegex = /^[A-Z]{2}[0-9]{2} [0-9]{11}$/;
  return dlRegex.test(dl.toUpperCase());
};

// PASSPORT
export const isValidPassport = (passport) => {
  if (!passport) return false;
  const passportRegex = /^[A-Z]{1}[0-9]{7}$/;
  return passportRegex.test(passport.toUpperCase());
};
