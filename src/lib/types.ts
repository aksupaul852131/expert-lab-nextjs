export interface FirmwareFile {
  label: string;
  name: string;
  url: string;
}

export interface FirmwareItem {
  id: string;
  slug: string;
  brandSlug: string;
  url: string;
  brand: string;
  title: string;
  mcu: string;
  family: string;
  rawCategory: string;
  category: string;
  catSlug: 'mcu-data' | 'eeprom-data';
  fileName: string;
  fileFormat: string;
  filesIncluded: FirmwareFile[];
  priceInr: number;
}

export interface OrderItemRecord {
  firmwareId: string;
  title: string;
  brand: string;
  mcu: string;
  priceInr: number;
  files: { name: string; index: number }[];
}

export interface OrderRecord {
  id: string;
  paymentId: string;
  razorpayOrderId: string;
  customerName: string;
  email: string;
  phone: string;
  couponCode: string;
  subtotalInr: number;
  discountInr: number;
  totalInr: number;
  status: 'completed' | 'pending' | 'failed';
  createdAt: number;
  expiresAt: number;
  items: OrderItemRecord[];
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: number;
}

export interface SiteSettings {
  razorpayKeyId: string;
  razorpayKeySecret: string;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: 'tls' | 'ssl';
  smtpUser: string;
  smtpPass: string;
}
