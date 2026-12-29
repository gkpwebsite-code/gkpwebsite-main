/**
 * The site's built-in wording. Each piece is editable in Sanity; these are the fallbacks shown
 * until a field is filled in, and what `npm run seed:content` copies into Sanity the first time.
 * Safe to import anywhere (no Sanity or server code).
 */

/** "As featured in" logos, shown until a list is set in Sanity. `ratio` is width over height. */
export const PRESS = [
  {
    name: "Vogue India",
    logo: "/images/press/vogue-india.svg",
    ratio: 2.347,
  },
  {
    name: "Condé Nast Traveller India",
    logo: "/images/press/conde-nast-traveller-india.svg",
    ratio: 2.817,
  },
  {
    name: "Wezoree",
    logo: "/images/press/wezoree.svg",
    ratio: 6.274,
    href: "https://wezoree.com/vendors/profile/12360-gautam-khullar/",
  },
];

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
  /** Set large across the two photographs; the last line is italic. */
  philosophyHeading: ["A quiet eye", "on a loud day."],
  philosophy: [
    "We believe a wedding is worth remembering the way it happened: loud, crowded, tender and a little out of order. That is the day we want to give back to you, with nothing smoothed over.",
    "We care about light and composition as much as we care about your grandmother’s laugh. A photograph should be beautiful, and it should be true. If we ever have to choose, we choose true.",
  ],
  /** Two portrait photographs from the galleries, until others are chosen in Sanity. */
  philosophyPhotos: [
    "https://cdn.sanity.io/images/rpgft93q/production/632ffd74419f8ae978670d7faad0b706f8950e62-3648x5472.jpg?w=1600&q=90&auto=format",
    "https://cdn.sanity.io/images/rpgft93q/production/42289d31fca3f9514a6cc1e34f46ec200019d999-1707x2560.jpg?w=1600&q=90&auto=format",
  ],
  approachStatement:
    "We don't direct your day. We watch it closely, wait for the light, and keep the moments you didn't know were happening.",
  closingLines: ["Your story,", "told the way", "it felt."],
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

/**
 * Page titles and descriptions for Google and link previews. Aimed at luxury destination
 * weddings, in India and internationally, rather than at one city. Page titles are followed by
 * the studio's name.
 */
export const SEO_TEXT = {
  homeTitle:
    "Gautam Khullar Photography | Luxury Destination Wedding Photographer",
  siteDescription:
    "Luxury wedding photography and films for destination weddings in India and around the world. Candid, editorial stories by Gautam Khullar Photography.",
  pages: {
    about: {
      title: "Luxury Weddings, India & Worldwide",
      description:
        "A quiet eye on a loud day. How we photograph luxury and destination weddings across India and the world: close, unhurried and true to how it happened.",
    },
    testimonials: {
      title: "Kind Words from Our Couples",
      description:
        "Couples on being photographed by Gautam Khullar Photography: candid, editorial stories of luxury weddings in India and abroad.",
    },
    faq: {
      title: "Destination Wedding Photography FAQ",
      description:
        "When to book, how to secure your date, travel for destination weddings in India and abroad, films, albums and delivery: your questions, answered.",
    },
    inquire: {
      title: "Check Your Wedding Date",
      description:
        "Planning a luxury wedding in India or abroad? Share your dates and destination with Gautam Khullar Photography. We travel worldwide and reply within 24 hours.",
    },
    privacy: {
      title: "Privacy Policy",
      description:
        "How Gautam Khullar Photography collects, uses and protects the details you share through this website.",
    },
  },
} as const;

export type SeoPage = keyof typeof SEO_TEXT.pages;
