export interface Booking {
  id: string;
  name: string;
  phone: string;
  details: string;
  hours: number;
  startDate: string;
  estimatedCost: number;
  paid: boolean;
  time: string;
  paymentProofUrl?: string; // base64 string for persistent demonstration
}

export interface GalleryItem {
  id: string;
  url: string;
  caption: string;
  isUserUploaded?: boolean;
}

export interface AppState {
  pricePerHour: number;
  bookings: Booking[];
  gallery: GalleryItem[];
}
