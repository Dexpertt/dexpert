/**
 * Central brand + business configuration.
 * Anything marked TODO(owner) should be confirmed by D Expert before launch.
 */
export const site = {
  name: "D Expert",
  legalName: "D Expert",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://dexpert.in").replace(/\/$/, ""),
  tagline: "Helping Businesses Scale With AI Automation, AI Agents & Digital Growth",
  description:
    "D Expert builds AI voice agents, AI receptionists, chatbots, CRM and WhatsApp automation, high-converting websites and performance marketing systems that help businesses capture more leads and grow faster.",
  mission:
    "We help businesses automate operations, improve customer support, generate leads, increase conversions, reduce manual work, and scale faster using AI, Automation and Digital Marketing.",
  founder: {
    name: "Pankaj Thakur",
    role: "Automation & Digital Marketing Expert",
    shortBio:
      "Pankaj Thakur is the founder of D Expert, an AI automation and digital marketing specialist who helps clinics, local service businesses, agencies and startups turn missed calls, slow follow-ups and manual work into automated growth systems.",
  },
  phone: "+91 98884 40300",
  phoneRaw: "+919888440300",
  /** WhatsApp runs on its own number. Keep both lines in sync. */
  whatsapp: "919873763204",
  whatsappDisplay: "+91 98737 63204",
  email: "info@dexpert.in",
  address: {
    street: "C 201-202 C, Phase 8B, Industrial Area Phase 8",
    locality: "Mohali",
    district: "SAS Nagar",
    region: "Punjab",
    postalCode: "160071",
    country: "IN",
    countryName: "India",
  },
  geo: { latitude: 30.7046, longitude: 76.7179 },
  hours: "Mo-Sa 09:30-19:30",
  hoursLabel: "Mon–Sat, 9:30 AM – 7:30 PM IST",
  /** Add real profile URLs here (e.g. linkedin: "https://www.linkedin.com/in/..."). Empty = hidden. */
  social: {} as Record<string, string>,
  /** Add your real X/Twitter handle (e.g. "@yourhandle") or leave undefined. */
  twitterHandle: undefined as string | undefined,
  calendly: {
    default: process.env.NEXT_PUBLIC_CALENDLY_URL || "https://calendly.com/dexprts/30min",
    aiDemo: process.env.NEXT_PUBLIC_CALENDLY_AI_DEMO_URL || "",
    automation: process.env.NEXT_PUBLIC_CALENDLY_AUTOMATION_URL || "",
    marketing: process.env.NEXT_PUBLIC_CALENDLY_MARKETING_URL || "",
  },
  /** Founder intro video. type: "youtube" | "vimeo" | "file". Leave id empty to show the designed poster with a booking CTA. */
  introVideo: {
    type: "youtube" as "youtube" | "vimeo" | "file",
    id: "", // e.g. "dQw4w9WgXcQ" for YouTube, "76979871" for Vimeo, "/videos/intro.mp4" for file
    poster: "",
  },
  keywords: [
    "AI Automation Services",
    "AI Voice Agent",
    "AI Receptionist",
    "Business Automation",
    "AI Chatbot Development",
    "Digital Marketing Agency",
    "Website Design Company",
    "Google Ads Services",
    "Meta Ads Services",
    "Lead Generation Agency",
    "CRM Automation",
    "WhatsApp Automation",
    "AI agency Mohali",
  ],
} as const;

/** Full postal address on one line. */
export const fullAddress = `${site.address.street}, ${site.address.locality}, ${site.address.district}, ${site.address.region} ${site.address.postalCode}, ${site.address.countryName}`;

export type BookingType = "consultation" | "aiDemo" | "automation" | "marketing";

export const bookingTypes: Record<BookingType, { label: string; description: string; duration: string; url: string }> = {
  consultation: {
    label: "Free Strategy Call",
    description: "A 30-minute growth consultation to map where AI and automation can add revenue and save time.",
    duration: "30 min",
    url: site.calendly.default,
  },
  aiDemo: {
    label: "Book AI Demo",
    description: "See an AI voice agent or chatbot live, configured for a business like yours.",
    duration: "20 min",
    url: site.calendly.aiDemo || site.calendly.default,
  },
  automation: {
    label: "Book Automation Call",
    description: "Walk through your workflows and leave with a prioritized automation plan.",
    duration: "45 min",
    url: site.calendly.automation || site.calendly.default,
  },
  marketing: {
    label: "Marketing Strategy Session",
    description: "Review your ads, funnel and tracking, and get a clear plan to lower cost per lead.",
    duration: "45 min",
    url: site.calendly.marketing || site.calendly.default,
  },
};

export const whatsappMessages = [
  "I want AI Automation",
  "I want Website Audit",
  "I want AI Voice Agent",
  "I need Digital Marketing",
  "I need a Website",
  "I want a Free Consultation",
] as const;

export function whatsappLink(message: string = "Hi D Expert, I'd like to know more.") {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function absoluteUrl(path = "/") {
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}
