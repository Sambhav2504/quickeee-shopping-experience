import type { Address, CardNetwork } from "../types/shopping";

export type FieldErrors<T extends string> = Partial<Record<T, string>>;

export type AddressField =
  | "name"
  | "phone"
  | "pincode"
  | "addressLine"
  | "city"
  | "state";

export function validateAddress(
  input: Omit<Address, "id" | "label">
): FieldErrors<AddressField> {
  const errors: FieldErrors<AddressField> = {};

  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = "Enter the recipient's full name.";
  }

  const phoneDigits = input.phone.replace(/\D/g, "");
  if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
    errors.phone = "Enter a valid 10-digit Indian mobile number starting with 6–9.";
  }

  const pinDigits = input.pincode.replace(/\D/g, "");
  if (!/^\d{6}$/.test(pinDigits)) {
    errors.pincode = "Enter a valid 6-digit pincode.";
  }

  if (!input.addressLine.trim() || input.addressLine.trim().length < 5) {
    errors.addressLine = "Enter house/flat number and street address.";
  }

  if (!input.city.trim() || input.city.trim().length < 2) {
    errors.city = "Enter a valid city.";
  }

  if (!input.state.trim() || input.state.trim().length < 2) {
    errors.state = "Enter a valid state.";
  }

  return errors;
}

const UPI_REGEX = /^[\w.-]{2,}@[a-zA-Z]{2,}$/;

export function validateUpiId(raw: string): {
  valid: boolean;
  normalized: string;
  willSimulateFailure: boolean;
  error?: string;
} {
  const normalized = raw.trim().toLowerCase();
  if (!normalized) {
    return {
      valid: false,
      normalized,
      willSimulateFailure: false,
      error: "Enter a UPI ID like name@okaxis or name@ybl.",
    };
  }
  if (!UPI_REGEX.test(normalized)) {
    return {
      valid: false,
      normalized,
      willSimulateFailure: false,
      error: "Use a valid UPI handle, e.g. name@okaxis or name@ybl.",
    };
  }
  return {
    valid: true,
    normalized,
    willSimulateFailure: normalized === "fail@upi",
  };
}

export function detectCardNetwork(rawNumber: string): CardNetwork | null {
  const digits = rawNumber.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("4")) return "Visa";
  if (digits.startsWith("5")) return "Mastercard";
  if (digits.startsWith("6")) return "RuPay";
  return null;
}

export type CardInput = {
  holderName: string;
  number: string;
  expiry: string; // MM/YY
  cvv: string;
};

export type CardField = "holderName" | "number" | "expiry" | "cvv";

/**
 * Validates demo card inputs without enforcing a Luhn check (per spec).
 * Prefix must be 4 (Visa), 5 (Mastercard), or 6 (RuPay).
 */
export function validateCard(
  input: CardInput,
  now: Date = new Date()
): {
  valid: boolean;
  network: CardNetwork | null;
  errors: FieldErrors<CardField>;
} {
  const errors: FieldErrors<CardField> = {};
  const digits = input.number.replace(/\D/g, "");
  const network = detectCardNetwork(digits);

  if (!input.holderName.trim() || input.holderName.trim().length < 2) {
    errors.holderName = "Enter the name printed on the card.";
  }

  if (digits.length !== 16) {
    errors.number = "Enter a 16-digit card number.";
  } else if (!network) {
    errors.number = "Demo cards must start with 4 (Visa), 5 (Mastercard), or 6 (RuPay).";
  }

  const expiryMatch = /^(\d{2})\/(\d{2})$/.exec(input.expiry.trim());
  if (!expiryMatch) {
    errors.expiry = "Enter expiry as MM/YY.";
  } else {
    const month = Number(expiryMatch[1]);
    const year = 2000 + Number(expiryMatch[2]);
    if (month < 1 || month > 12) {
      errors.expiry = "Enter a valid month between 01 and 12.";
    } else {
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;
      if (year < currentYear || (year === currentYear && month < currentMonth)) {
        errors.expiry = "Card has expired. Use current month or a future date.";
      }
    }
  }

  const cvvDigits = input.cvv.replace(/\D/g, "");
  if (!/^\d{3}$/.test(cvvDigits)) {
    errors.cvv = "Enter a 3-digit CVV.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    network,
    errors,
  };
}

export function validateNetbanking(bankId: string): {
  valid: boolean;
  error?: string;
} {
  if (!bankId.trim()) {
    return { valid: false, error: "Select a bank to continue." };
  }
  return { valid: true };
}
