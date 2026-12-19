import { describe, expect, it } from "vitest";
import {
  detectCardNetwork,
  validateAddress,
  validateCard,
  validateNetbanking,
  validateUpiId,
} from "./validation";

const NOW = new Date("2026-12-19T14:00:00Z");

describe("validation utilities", () => {
  it("validates UPI IDs including fail@upi simulation flag", () => {
    expect(validateUpiId("sambhav@okaxis")).toEqual({
      valid: true,
      normalized: "sambhav@okaxis",
      willSimulateFailure: false,
    });

    expect(validateUpiId("fail@upi")).toEqual({
      valid: true,
      normalized: "fail@upi",
      willSimulateFailure: true,
    });

    expect(validateUpiId("FAIL@UPI").willSimulateFailure).toBe(true);
    expect(validateUpiId("invalid-upi").valid).toBe(false);
    expect(validateUpiId("a@b").valid).toBe(false);
    expect(validateUpiId("").valid).toBe(false);
  });

  it("detects Visa, Mastercard, and RuPay prefixes", () => {
    expect(detectCardNetwork("4111 1111 1111 1111")).toBe("Visa");
    expect(detectCardNetwork("5500 0000 0000 0004")).toBe("Mastercard");
    expect(detectCardNetwork("6070 0000 0000 0000")).toBe("RuPay");
    expect(detectCardNetwork("3782 8224 6310 005")).toBeNull();
  });

  it("validates card fields without enforcing a Luhn check", () => {
    // Arbitrary non-Luhn Visa number must pass
    const ok = validateCard(
      {
        holderName: "Sambhav Kumath",
        number: "4000 1234 5678 9012",
        expiry: "12/26", // current month allowed
        cvv: "123",
      },
      NOW
    );
    expect(ok.valid).toBe(true);
    expect(ok.network).toBe("Visa");
    expect(ok.errors).toEqual({});

    // Past expiry rejected
    const expired = validateCard(
      {
        holderName: "Sambhav Kumath",
        number: "5123 4567 8901 2345",
        expiry: "11/26",
        cvv: "123",
      },
      NOW
    );
    expect(expired.valid).toBe(false);
    expect(expired.errors.expiry).toBeTruthy();

    // Bad prefix, short number, bad CVV, missing name
    const bad = validateCard(
      {
        holderName: " ",
        number: "3111 2222 3333 4444",
        expiry: "01/28",
        cvv: "12",
      },
      NOW
    );
    expect(bad.valid).toBe(false);
    expect(bad.errors.holderName).toBeTruthy();
    expect(bad.errors.number).toBeTruthy();
    expect(bad.errors.cvv).toBeTruthy();
  });

  it("validates Indian shipping addresses", () => {
    const validErrors = validateAddress({
      name: "Aarav Mehta",
      phone: "9820112233",
      pincode: "400050",
      addressLine: "14B, Pali Hill Lane, Bandra West",
      city: "Mumbai",
      state: "Maharashtra",
    });
    expect(validErrors).toEqual({});

    const badErrors = validateAddress({
      name: "A",
      phone: "5123456789", // does not start with 6-9
      pincode: "40005", // 5 digits
      addressLine: "12",
      city: "",
      state: "",
    });
    expect(Object.keys(badErrors)).toEqual([
      "name",
      "phone",
      "pincode",
      "addressLine",
      "city",
      "state",
    ]);
  });

  it("validates netbanking bank selection", () => {
    expect(validateNetbanking("hdfc").valid).toBe(true);
    expect(validateNetbanking("").valid).toBe(false);
  });
});
