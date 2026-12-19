import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type { Address } from "../../types/shopping";
import { type AddressField, type FieldErrors, validateAddress } from "../../utils/validation";

type AddressModalProps = {
  open: boolean;
  initial?: Address | null;
  onClose: () => void;
  onSave: (address: Address) => void;
};

export function AddressModal({ open, initial, onClose, onSave }: AddressModalProps) {
  const [label, setLabel] = useState("Home");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pincode, setPincode] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [errors, setErrors] = useState<FieldErrors<AddressField>>({});

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setLabel(initial.label);
      setName(initial.name);
      setPhone(initial.phone);
      setPincode(initial.pincode);
      setAddressLine(initial.addressLine);
      setCity(initial.city);
      setState(initial.state);
    } else {
      setLabel("Other");
      setName("");
      setPhone("");
      setPincode("");
      setAddressLine("");
      setCity("");
      setState("");
    }
    setErrors({});
  }, [open, initial]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = {
      name: name.trim(),
      phone: phone.replace(/\D/g, ""),
      pincode: pincode.replace(/\D/g, ""),
      addressLine: addressLine.trim(),
      city: city.trim(),
      state: state.trim(),
    };
    const nextErrors = validateAddress(cleaned);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    onSave({
      id: initial?.id ?? `addr-${Date.now()}`,
      label: label.trim() || "Home",
      ...cleaned,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="address-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="address-modal-title" className="font-display text-2xl">
            {initial ? "Edit address" : "Add new address"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close address form"
            className="inline-flex h-11 w-11 items-center justify-center border border-[var(--border-subtle)] hover:border-[var(--text-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <fieldset>
            <legend className="text-xs font-medium text-[var(--text-secondary)]">
              Label
            </legend>
            <div className="mt-1.5 flex gap-2">
              {["Home", "Work", "Other"].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={label === opt}
                  onClick={() => setLabel(opt)}
                  className={`min-h-10 border px-4 text-xs font-semibold ${
                    label === opt
                      ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-white"
                      : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="addr-name" className="block text-sm font-medium">
              Full name
            </label>
            <input
              id="addr-name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "addr-name-err" : undefined}
              className="mt-1 min-h-11 w-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm focus:border-[var(--text-primary)]"
            />
            {errors.name && (
              <p id="addr-name-err" role="alert" className="mt-1 text-xs text-[var(--danger)]">
                {errors.name}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="addr-phone" className="block text-sm font-medium">
                Mobile number
              </label>
              <input
                id="addr-phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={10}
                placeholder="10-digit number"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "addr-phone-err" : undefined}
                className="mt-1 min-h-11 w-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm focus:border-[var(--text-primary)]"
              />
              {errors.phone && (
                <p id="addr-phone-err" role="alert" className="mt-1 text-xs text-[var(--danger)]">
                  {errors.phone}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="addr-pin" className="block text-sm font-medium">
                Pincode
              </label>
              <input
                id="addr-pin"
                name="pincode"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={6}
                placeholder="6 digits"
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                aria-invalid={Boolean(errors.pincode)}
                aria-describedby={errors.pincode ? "addr-pin-err" : undefined}
                className="mt-1 min-h-11 w-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm focus:border-[var(--text-primary)]"
              />
              {errors.pincode && (
                <p id="addr-pin-err" role="alert" className="mt-1 text-xs text-[var(--danger)]">
                  {errors.pincode}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="addr-line" className="block text-sm font-medium">
              Address line
            </label>
            <input
              id="addr-line"
              name="addressLine"
              type="text"
              autoComplete="address-line1"
              placeholder="House/flat no., building, street"
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              aria-invalid={Boolean(errors.addressLine)}
              aria-describedby={errors.addressLine ? "addr-line-err" : undefined}
              className="mt-1 min-h-11 w-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm focus:border-[var(--text-primary)]"
            />
            {errors.addressLine && (
              <p id="addr-line-err" role="alert" className="mt-1 text-xs text-[var(--danger)]">
                {errors.addressLine}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="addr-city" className="block text-sm font-medium">
                City
              </label>
              <input
                id="addr-city"
                name="city"
                type="text"
                autoComplete="address-level2"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-invalid={Boolean(errors.city)}
                aria-describedby={errors.city ? "addr-city-err" : undefined}
                className="mt-1 min-h-11 w-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm focus:border-[var(--text-primary)]"
              />
              {errors.city && (
                <p id="addr-city-err" role="alert" className="mt-1 text-xs text-[var(--danger)]">
                  {errors.city}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="addr-state" className="block text-sm font-medium">
                State
              </label>
              <input
                id="addr-state"
                name="state"
                type="text"
                autoComplete="address-level1"
                value={state}
                onChange={(e) => setState(e.target.value)}
                aria-invalid={Boolean(errors.state)}
                aria-describedby={errors.state ? "addr-state-err" : undefined}
                className="mt-1 min-h-11 w-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm focus:border-[var(--text-primary)]"
              />
              {errors.state && (
                <p id="addr-state-err" role="alert" className="mt-1 text-xs text-[var(--danger)]">
                  {errors.state}
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="mt-2 flex min-h-12 w-full items-center justify-center bg-[var(--text-primary)] px-6 text-sm font-semibold text-white hover:bg-black"
          >
            Save address
          </button>
        </form>
      </div>
    </div>
  );
}
