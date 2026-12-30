// The portal's rule for a phone number: an optional leading +, then 7 to 15
// digits; spaces, - ( ) and . between the digits are allowed.

export const PHONE_REQUIRED = "Phone number is required.";
export const PHONE_INVALID =
  "Please enter a valid phone number: 7 to 15 digits, with an optional + in front.";

export const isValidPhone = (value: string | undefined | null): boolean => {
  const text = (value || "").trim();
  return /^\+?[\d\s\-().]+$/.test(text) && /^\d{7,15}$/.test(text.replace(/[^\d]/g, ""));
};

/** Whether an error text of apply_job says the profile has no phone number. */
export const isPhoneRefusal = (error: unknown): boolean =>
  typeof error === "string" && /phone number to your profile/i.test(error);
