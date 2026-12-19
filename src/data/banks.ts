export type Bank = {
  id: string;
  name: string;
  popular: boolean;
};

export const BANKS: Bank[] = [
  { id: "hdfc", name: "HDFC Bank", popular: true },
  { id: "icici", name: "ICICI Bank", popular: true },
  { id: "sbi", name: "State Bank of India", popular: true },
  { id: "axis", name: "Axis Bank", popular: true },
  { id: "kotak", name: "Kotak Mahindra Bank", popular: true },
  { id: "idfc", name: "IDFC FIRST Bank", popular: false },
  { id: "indusind", name: "IndusInd Bank", popular: false },
  { id: "bob", name: "Bank of Baroda", popular: false },
  { id: "pnb", name: "Punjab National Bank", popular: false },
  { id: "canara", name: "Canara Bank", popular: false },
  { id: "yes", name: "Yes Bank", popular: false },
  { id: "federal", name: "Federal Bank", popular: false },
];
