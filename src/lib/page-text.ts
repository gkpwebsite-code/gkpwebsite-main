/**
 * The site's built-in wording. Each piece is editable in Sanity; these are the fallbacks shown
 * until a field is filled in, and what `npm run seed:content` copies into Sanity the first time.
 * Safe to import anywhere (no Sanity or server code).
 */

/** Awards shown on the About page until a list is set in Sanity. */
export const ABOUT_AWARDS = [
  {
    title: "Best Wedding Photographers for Hindu Weddings 2026",
    from: "Wezoree",
    badge: "/images/awards/wezoree-hindu-weddings-2026.svg",
    href: "https://wezoree.com/vendors/profile/12360-gautam-khullar/awards/",
  },
  {
    title: "Best Wedding Photographers in India 2026",
    from: "Wezoree",
    badge: "/images/awards/wezoree-india-2026.svg",
    href: "https://wezoree.com/vendors/profile/12360-gautam-khullar/awards/",
  },
  {
    title: "Best Photographers in India 2024",
    from: "Wezoree",
    badge: "/images/awards/wezoree-india-2024.svg",
    href: "https://wezoree.com/vendors/profile/12360-gautam-khullar/awards/",
  },
];

export const ABOUT_TEXT = {
  introStatement:
    "A wedding is never just two people. It is two families, a hundred rituals and a thousand *small glances.* We are there for all of it, and give it back to you *as it felt.*",
  founderLabel: "Founder & photographer",
  bio: [
    "Gautam came to weddings through people, not cameras. He is most at home in the in-between moments: a father straightening a turban, a sister’s laugh before the pheras, the hush that falls when the music stops.",
    "His way of working is unhurried. He reads a room before he lifts the camera, earns the trust of your families, and lets the day unfold on its own terms. What you receive feels less like a record of the day and more like a memory of it.",
    "Based in India and travelling wherever love takes him, he keeps his calendar small, so every couple has his full attention.",
  ],
  approachStatement:
    "We don't direct your day. We watch it closely, wait for the light, and keep the moments you didn't know were happening.",
  closingLines: ["Your story,", "told the way", "it felt."],
  portrait: "/images/about/gautam.webp",
};

export const INQUIRE_TEXT = {
  headingLines: ["Begin with", "hello."],
  intro:
    "Every wedding we photograph begins with a conversation. Tell us about the two of you, your people and your plans.",
  replyNote: "We reply within 24 hours.",
};

export const TESTIMONIALS_TEXT = {
  headingLines: ["Kind", "words."],
  closingLines: ["Your story", "could be next."],
};

export const FAQ_TEXT = {
  eyebrow: "Good to know",
  heading: "Questions, *answered*",
  intro: "The things couples ask us most. Anything else, just write.",
};

export const FOOTER_TEXT = {
  heading: ["Let’s tell", "your story."],
};

export const NOT_FOUND_TEXT = {
  heading: "Nothing found",
  message:
    "This page doesn’t exist. The link may be old, or the address may have a typo.",
  buttonLabel: "Back to photos",
};

/** Page titles and descriptions for Google and link previews. */
export const SEO_TEXT = {
  siteDescription:
    "Editorial wedding photography — cinematic storytelling, light, and lasting stories.",
  pages: {
    about: { title: "About", description: "" },
    testimonials: {
      title: "Testimonials",
      description:
        "Couples photographed by Gautam Khullar Photography, in their own words.",
    },
    faq: {
      title: "FAQ",
      description:
        "Booking, travel, coverage, delivery and albums: the questions couples ask Gautam Khullar Photography most.",
    },
    inquire: { title: "Inquire", description: "" },
    privacy: {
      title: "Privacy Policy",
      description:
        "How Gautam Khullar Photography collects, uses and protects the details you share through this website.",
    },
    terms: { title: "Terms & Conditions", description: "" },
  },
} as const;

export type SeoPage = keyof typeof SEO_TEXT.pages;
