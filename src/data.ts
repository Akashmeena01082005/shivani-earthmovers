import { Booking, GalleryItem } from "./types";

export const INITIAL_PRICE_PER_HOUR = 1800; // Standard rate in INR (₹)

export const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: "g1",
    url: "https://images.unsplash.com/photo-1579684389782-64d84b5e9053?auto=format&fit=crop&q=80&w=800",
    caption: "CAT Motor Grader performing precision sub-grade preparation"
  },
  {
    id: "g2",
    url: "https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&q=80&w=800",
    caption: "Highway leveling and surface finishing on state expressway"
  },
  {
    id: "g3",
    url: "https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?auto=format&fit=crop&q=80&w=800",
    caption: "Heavy duty operations at the mining site development"
  },
  {
    id: "g4",
    url: "https://images.unsplash.com/photo-1624969862644-791f3dc98927?auto=format&fit=crop&q=80&w=800",
    caption: "Land clearing and site leveling for commercial logistics park"
  }
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: "b1",
    name: "Rajesh Kumar (NHAI Project)",
    phone: "+91 98765 43210",
    details: "Sub-grade road preparation for a 5 km stretch on NH-48. High precision required with dual slope sensors.",
    hours: 120,
    startDate: "2026-07-02",
    estimatedCost: 216000,
    paid: true,
    time: "2026-06-25, 14:30:15",
    paymentProofUrl: "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: "b2",
    name: "Aman Preet Singh",
    phone: "+91 88877 66554",
    details: "Land leveling of a 10-acre site for industrial warehouse foundation. Clayey soil.",
    hours: 45,
    startDate: "2026-07-10",
    estimatedCost: 81000,
    paid: false,
    time: "2026-06-26, 09:15:00"
  },
  {
    id: "b3",
    name: "Meena Infra Projects",
    phone: "+91 70142 99881",
    details: "Spreading base materials and final trimming on rural road project.",
    hours: 80,
    startDate: "2026-07-15",
    estimatedCost: 144000,
    paid: false,
    time: "2026-06-26, 11:22:40"
  }
];
