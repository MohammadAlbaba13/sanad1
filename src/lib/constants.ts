export const AVAILABILITY = ["IN_STOCK", "LIMITED", "OUT_OF_STOCK", "UNKNOWN"] as const;
export type Availability = (typeof AVAILABILITY)[number];

export const RFQ_STATUS = ["DRAFT", "SENDING", "AWAITING", "ANSWERED", "COMPLETED", "CANCELLED"] as const;
export type RfqStatus = (typeof RFQ_STATUS)[number];

export const ROLES = ["BUYER", "SUPPLIER", "ADMIN"] as const;

export const PAGE_SIZE = 12;
