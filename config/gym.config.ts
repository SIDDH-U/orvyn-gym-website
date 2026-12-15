import { ThemeName } from "./themes";

export interface HeroChipPosition {
  x: number; // % of photo width
  y: number; // % of photo height
  align?: "left" | "center" | "right";
}

export interface HeroDesktopChipAnchor {
  anchor: "navbar-right-eyebrow" | "stats-right" | "photo";
  x?: number; // % of photo width (0-100) when anchor === "photo"
  y?: number; // % of photo height (0-100) when anchor === "photo"
  align?: "left" | "center" | "right";
  gapPx?: number;
  minGapPx?: number;
}

export interface HeroConfig {
  image: string;
  imageMobile?: string;
  alt: string;
  focalPoint: {
    desktop: string;
    mobile: string;
  };
  chips: {
    desktop: {
      live: HeroDesktopChipAnchor;
      rating: HeroDesktopChipAnchor;
    };
    mobile: {
      live: HeroChipPosition;
      rating: HeroChipPosition;
    };
  };
}

export interface HeroChipsConfig {
  liveMessages: string[];
  ratingText: string;
}

export interface GymConfig {
  // Brand identity
  name: string;
  shortName: string;
  tagline: string;
  slug: string;
  logoImage?: string; // Optional path to custom logo image, otherwise auto-text logo is generated
  logoSubtitle?: string; // Optional subtitle rendered under/with auto logo

  // Hero section text composition & media
  heroBadge: string;
  heroHeadline: {
    line1: string; // Top line (white on desktop & mobile)
    line2: string; // Bottom line (accent neon lime on desktop & mobile)
  };
  heroSubtext: string;
  heroCtaText: string;
  heroChips: HeroChipsConfig;
  hero: HeroConfig;

  // Contact & communications
  phone: string; // Display format, e.g. "Your Phone No."
  phoneRaw: string; // Raw digits with country code for tel:, e.g. "918080076322"
  whatsappNumber: string; // Digits only, used for all wa.me links, e.g. "918080076322"
  email: string;
  domain: string; // Canonical URL, e.g. "https://yourgym.com"

  // Location & mapping
  address: string;
  city: string;
  area: string;
  pincode: string;
  state: string;
  mapsLink: string;
  embedMapUrl?: string; // Optional iframe map URL

  // Operating hours
  hours: {
    weekday: string;
    weekend: string;
    saturday?: string;
    sunday?: string;
  };

  // Social media profiles (optional)
  socials?: {
    instagram?: string;
    facebook?: string;
    youtube?: string;
  };

  // Head coach overview
  headCoach?: {
    name: string;
    title: string;
    yearsExperience: number | string;
  };

  // Numerical & badge stats (overridable or hideable)
  stats: {
    coaches?: { value: string; label: string; caption?: string; show?: boolean; numeric?: number; suffix?: string };
    openDaily?: { value: string; label: string; caption?: string; show?: boolean };
    machines?: { value: string; label: string; caption?: string; show?: boolean; numeric?: number; suffix?: string };
    members?: { value: string; label: string; caption?: string; show?: boolean; numeric?: number; suffix?: string };
    yearsRunning?: { value: string; label: string; caption?: string; show?: boolean; numeric?: number; suffix?: string };
    rating?: { value: string; label: string; caption?: string; show?: boolean };
    reviewCount?: { value: string; label: string; caption?: string; show?: boolean; numeric?: number; suffix?: string };
  };

  // Active theme preset ("volt" | "ember" | "crimson" | "ice")
  theme: ThemeName;

  // Currency formatting for pricing display
  currency?: {
    symbol: string;
    code: string;
    locale: string;
  };

  // Optional video tour URL for "Inside the Gym" lightbox (hidden when empty)
  gymTourVideoUrl?: string;

  // Granular section display toggles
  sections: {
    showStats: boolean;
    showAbout: boolean;
    showGymTour: boolean;
    showMarquee: boolean;
    showPrograms: boolean;
    showCoaches: boolean;
    showMemberships: boolean;
    showReviews: boolean;
    showFinalCta: boolean;
    showMap: boolean;
    showFaq: boolean;
    showGallery: boolean;
    showJoinPopup: boolean;
    showStickyBar: boolean;
  };

  // Sample mode toggle: when true, sample badges appear on coaches, reviews, stats
  sampleMode: boolean;
}

/**
 * =========================================================================
 * GYM CONFIGURATION (THE ONLY FILE EDITED PER GYM)
 * =========================================================================
 */
export const gymConfig: GymConfig = {
  name: "Your Gym",
  shortName: "Your Gym",
  tagline: "TRAIN HARDER. LIVE STRONGER.",
  slug: "your-gym",
  logoSubtitle: "FITNESS CLUB",
  // logoImage: "/images/gym/logo.png", // Uncomment to use custom logo image

  heroBadge: "DISCIPLINE BUILDS FREEDOM",
  heroHeadline: {
    line1: "TRAIN HARDER.",
    line2: "LIVE STRONGER.",
  },
  heroSubtext: "A premium gym for people who want more from themselves.",
  heroCtaText: "START FREE TRIAL",
  heroChips: {
    liveMessages: [
      "LIVE NOW · 18 training",
      "NEXT CLASS · HIIT 6:00 PM",
      "OPEN TILL 11PM",
    ],
    ratingText: "4.9 · 500+ REVIEWS",
  },
  hero: {
    image: "/images/hero-desktop.jpg",
    imageMobile: "/images/hero-mobile.webp",
    alt: "Gym floor with a sharp heavy dumbbell rack in the foreground and an athlete training on the right",
    focalPoint: {
      desktop: "68% 0%",
      mobile: "50% 34%",
    },
    chips: {
      desktop: {
        live: { anchor: "photo", x: 78.2, y: 28.5, align: "left" },
        rating: { anchor: "photo", x: 62, y: 53.6, align: "center" },
      },
      mobile: {
        live: { x: 4, y: 27, align: "left" },
        rating: { x: 96, y: 35, align: "right" },
      },
    },
  },

  phone: "Your Phone No.",
  phoneRaw: "918080076322",
  whatsappNumber: "918080076322",
  email: "hello@yourgym.com",
  domain: "https://yourgym.com",

  address: "Your City",
  city: "Your City",
  area: "",
  pincode: "",
  state: "",
  mapsLink: "https://maps.google.com/?q=Your+Gym+Your+City",
  embedMapUrl: "",

  hours: {
    weekday: "5:00 AM – 11:00 PM",
    weekend: "5:00 AM – 9:00 PM",
    saturday: "5:00 AM – 11:00 PM",
    sunday: "5:00 AM – 9:00 PM",
  },

  socials: {
    instagram: "https://instagram.com/yourgym",
    facebook: "https://facebook.com",
    youtube: "https://youtube.com",
  },

  currency: {
    symbol: "₹",
    code: "INR",
    locale: "en-IN",
  },

  gymTourVideoUrl: "",

  headCoach: {
    name: "Alex Vance",
    title: "Head of Strength & Olympic Lifting",
    yearsExperience: 10,
  },

  stats: {
    coaches: {
      value: "12+",
      numeric: 12,
      suffix: "+",
      label: "Coaches",
      caption: "Certified elite specialists",
      show: true,
    },
    openDaily: {
      value: "5AM–11PM",
      label: "Open Daily",
      caption: "Train on your schedule, 7 days",
      show: true,
    },
    machines: {
      value: "60+",
      numeric: 60,
      suffix: "+",
      label: "Machines",
      caption: "Precision selectorized & free weights",
      show: true,
    },
    members: {
      value: "850+",
      numeric: 850,
      suffix: "+",
      label: "Active Members",
      caption: "Dedicated community of athletes",
      show: true,
    },
    yearsRunning: {
      value: "8+",
      numeric: 8,
      suffix: "+",
      label: "Years Strong",
      caption: "Transforming lives since 2018",
      show: true,
    },
    rating: {
      value: "4.9",
      label: "Average Rating",
      caption: "From 300+ verified member reviews",
      show: true,
    },
    reviewCount: {
      value: "300+",
      numeric: 300,
      suffix: "+",
      label: "Member Reviews",
      caption: "Rated 5-stars across platforms",
      show: true,
    },
  },

  theme: "volt",

  sections: {
    showStats: true,
    showAbout: true,
    showGymTour: true,
    showMarquee: true,
    showPrograms: true,
    showCoaches: true,
    showMemberships: true,
    showReviews: true,
    showFinalCta: true,
    showMap: true,
    showFaq: true,
    showGallery: false,
    showJoinPopup: true,
    showStickyBar: true,
  },

  sampleMode: true,
};

export default gymConfig;
