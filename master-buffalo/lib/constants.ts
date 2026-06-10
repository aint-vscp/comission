// ==============================
// Master Buffalo - Brand Constants
// ==============================

export interface MenuItem {
  name: string;
  price: number;
}

export interface MenuCategory {
  id: string;
  name: string;
  description: string;
  layout: "tiered" | "grid";
  items: MenuItem[];
}

export interface Location {
  id: string;
  name: string;
  address: string;
  hours: string;
  mapUrl: string;
  featured: boolean;
}

// Navigation
export const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Menu", href: "#menu" },
  { label: "Locations", href: "#locations" },
] as const;

// Brand
export const BRAND = {
  name: "Master Buffalo",
  tagline: "Wings · Silog · Shake",
  rating: 4.4,
  reviewCount: 126,
  priceRange: "₱1–200",
  services: ["Dine-in", "Takeout"] as const,
};

// Menu Categories
export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: "buffalo-wings",
    name: "Buffalo Wings",
    description:
      "Our signature crispy buffalo wings tossed in your choice of sauce",
    layout: "tiered",
    items: [
      { name: "2 pcs", price: 117 },
      { name: "4 pcs", price: 202 },
      { name: "6 pcs w/ dip", price: 289 },
      { name: "10 pcs w/ dip", price: 479 },
    ],
  },
  {
    id: "bilao",
    name: "Bilao Party Platters",
    description:
      "Perfect for sharing — crispy wings served on a traditional bilao",
    layout: "tiered",
    items: [
      { name: "20 pcs", price: 973 },
      { name: "30 pcs w/ dip", price: 1399 },
    ],
  },
  {
    id: "salted-egg-wings",
    name: "Salted Egg Wings",
    description:
      "Golden crispy wings coated in rich, savory salted egg sauce",
    layout: "tiered",
    items: [
      { name: "2 pcs", price: 144 },
      { name: "4 pcs", price: 225 },
      { name: "6 pcs w/ dip", price: 298 },
      { name: "10 pcs w/ dip", price: 487 },
    ],
  },
  {
    id: "silog-meals",
    name: "Silog Meals",
    description:
      "Classic Filipino breakfast combos served all day — sinangag, itlog, and your choice of ulam",
    layout: "grid",
    items: [
      { name: "Tocilog", price: 172 },
      { name: "Hungsilog", price: 160 },
      { name: "Porksilog", price: 172 },
      { name: "Chicksilog", price: 172 },
      { name: "Tapsilog", price: 172 },
    ],
  },
  {
    id: "extras",
    name: "Extras & Dips",
    description:
      "Complete your meal with our signature sides and dipping sauces",
    layout: "grid",
    items: [
      { name: "Signature Dip", price: 15 },
      { name: "Rice", price: 20 },
      { name: "Garlic Mayo", price: 15 },
      { name: "Cheese Dip", price: 15 },
      { name: "Honey Mustard", price: 15 },
      { name: "911 Hot Sauce", price: 15 },
    ],
  },
];

// Locations
export const LOCATIONS: Location[] = [
  {
    id: "pup-main",
    name: "PUP Main",
    address:
      "PUP Institute of Technology, 19 1016 Anonas, Santa Mesa, Manila",
    hours: "Mon–Sun 10AM–10PM",
    mapUrl:
      "https://www.google.com/maps/search/PUP+Institute+of+Technology+Anonas+Santa+Mesa+Manila",
    featured: true,
  },
  {
    id: "nadelco",
    name: "Nadelco",
    address: "Nadelco, Manila",
    hours: "Mon–Sun 10AM–10PM",
    mapUrl: "https://www.google.com/maps/search/Nadelco+Manila",
    featured: false,
  },
  {
    id: "tondo",
    name: "Tondo",
    address: "Tondo, Manila",
    hours: "Mon–Sun 10AM–10PM",
    mapUrl: "https://www.google.com/maps/search/Tondo+Manila",
    featured: false,
  },
  {
    id: "pup-condotel",
    name: "PUP Condotel",
    address: "PUP Condotel, Manila",
    hours: "Mon–Sun 10AM–10PM",
    mapUrl: "https://www.google.com/maps/search/PUP+Condotel+Manila",
    featured: false,
  },
  {
    id: "barangka",
    name: "Barangka",
    address: "Barangka, Mandaluyong",
    hours: "Mon–Sun 10AM–10PM",
    mapUrl: "https://www.google.com/maps/search/Barangka+Mandaluyong",
    featured: false,
  },
];

// Social Links
export const SOCIAL_LINKS = [
  { platform: "Instagram", url: "#", icon: "instagram" as const },
  { platform: "Facebook", url: "#", icon: "facebook" as const },
  { platform: "TikTok", url: "#", icon: "tiktok" as const },
];
