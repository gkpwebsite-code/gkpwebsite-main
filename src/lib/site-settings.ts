import {
  CONTACT_DETAILS,
  SOCIAL_LINKS,
  type SocialLink,
} from "@/lib/constants";
import { FOOTER_TEXT, PRESS } from "@/lib/page-text";

/** A publication the studio's work has appeared in; `ratio` is its logo's width over height. */
export type PressMention = {
  name: string;
  logo: string;
  ratio: number;
  href?: string;
};

/** Contact details, social links, press and footer words, edited in Sanity under “Contact, social, press & footer”. */
export type SiteSettings = {
  email: string;
  phone: string;
  basedIn: string;
  availability: string;
  /** Short line under the email in the menu, e.g. "Now booking 2027 & 2028". */
  bookingLine: string;
  socialLinks: readonly SocialLink[];
  /** "As featured in" logos: the opening, the end of the home page and About. */
  press: readonly PressMention[];
  /** The footer's big invitation, one entry per line. */
  footerHeading: readonly string[];
};

/** The built-in values, used until Sanity has them (safe to import in the browser). */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  email: CONTACT_DETAILS.email,
  phone: CONTACT_DETAILS.phone,
  basedIn: CONTACT_DETAILS.city,
  availability: "Available worldwide",
  bookingLine: "Now booking 2027 & 2028",
  socialLinks: SOCIAL_LINKS,
  press: PRESS,
  footerHeading: FOOTER_TEXT.heading,
};

/** The numbers in the phone setting, which are written with a slash between them. */
export const phoneNumbers = (phone: string) =>
  phone
    .split("/")
    .map((number) => number.trim())
    .filter(Boolean);

/** `tel:` link for a phone number written for people. */
export const phoneHref = (phone: string) =>
  `tel:${phone.replace(/[^\d+]/g, "")}`;
