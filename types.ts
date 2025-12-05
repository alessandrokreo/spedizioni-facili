export interface ShippingAddress {
  id: string;
  fullName: string;
  company?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  phoneNumber: string;
  email: string;
  notes?: string;
  
  // Product Details
  items?: OrderItem[]; // Supporto multi-prodotto
  contentDescription?: string; // Nome prodotto
  packageWeight?: string;      // Peso (es. "3.00")
  
  // Split Dimensions
  packageLength?: string;      // Lunghezza cm
  packageWidth?: string;       // Larghezza cm
  packageHeight?: string;      // Altezza cm
  
  totalQuantity?: number;      // Numero colli/pezzi
  
  originalRaw?: string; 
}

export interface OrderItem {
  description: string;
  quantity: number;
  weight?: string;
  length?: string;
  width?: string;
  height?: string;
}

export interface CourierMapping {
  courierName: string;
  // Static config
  clientCodeSelector?: string;
  clientCodeValue?: string;
  
  // New: Order Reference
  orderReferenceSelector?: string;
  
  // Address Selectors
  fullNameSelector: string;
  companySelector: string;
  addressLine1Selector: string;
  addressLine2Selector: string;
  citySelector: string;
  provinceSelector: string;
  postalCodeSelector: string;
  countrySelector: string;
  phoneNumberSelector: string;
  phoneNumberPart2Selector?: string; // New: For splitting phone numbers
  emailSelector: string;

  // Product Selectors
  contentDescriptionSelector?: string;
  packageWeightSelector?: string;
  
  // Split Dimension Selectors
  packageLengthSelector?: string;
  packageWidthSelector?: string;
  packageHeightSelector?: string;
  
  totalQuantitySelector?: string;
}

export enum ParseStatus {
  IDLE = 'IDLE',
  PARSING = 'PARSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}