// Fictional demo data. Nothing here comes from Itron, a utility or a real SAP system.
export const PLANTS = {
  DSM1: "Des Moines depot",
  OMA1: "Omaha depot",
  PIA1: "Peoria depot",
};

export const MATERIALS = {
  "GM-500G": { description: "Gas endpoint module, 500G", unitCost: 62, firmware: "5.2", substitute: "GM-520G" },
  "GM-520G": { description: "Gas endpoint module, 520G", unitCost: 71, firmware: "6.0", substitute: null },
  "WM-100W": { description: "Water endpoint module, 100W", unitCost: 58, firmware: "3.4", substitute: null },
  "NR-ROUTER": { description: "Network router, pole mount", unitCost: 940, firmware: "8.1", substitute: null },
};

// Unrestricted stock by plant, before any inbound delivery is accepted.
export const STOCK = {
  "GM-500G": { DSM1: 0, OMA1: 240, PIA1: 60 },
  "GM-520G": { DSM1: 200, OMA1: 0, PIA1: 0 },
  "WM-100W": { DSM1: 420, OMA1: 90, PIA1: 310 },
  "NR-ROUTER": { DSM1: 2, OMA1: 1, PIA1: 6 },
};

// Inbound batches. GM-B7731 is the hero of the demo: 320 ordered, 180 arrive on old firmware.
export const BATCHES = {
  "GM-B7731": { material: "GM-500G", plant: "DSM1", purchaseOrder: "4500018842", orderedQty: 320, goodQty: 140, failedQty: 180, expectedFirmware: "5.2", foundFirmware: "4.9", certificate: "Present" },
  "WM-B2210": { material: "WM-100W", plant: "PIA1", purchaseOrder: "4500018850", orderedQty: 150, goodQty: 150, failedQty: 0, expectedFirmware: "3.4", foundFirmware: "3.4", certificate: "Missing" },
  "NR-B0091": { material: "NR-ROUTER", plant: "OMA1", purchaseOrder: "4500018861", orderedQty: 8, goodQty: 6, failedQty: 2, expectedFirmware: "8.1", foundFirmware: "8.1", certificate: "Present" },
};

export const TRANSFER = { cost: 540, days: 1 };
export const SUBSTITUTE_DAYS = 1;
export const EXPEDITE = { base: 1700, perUnit: 25, days: 6 };
