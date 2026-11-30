import {
  CONTACT_DETAILS,
  SOCIAL_LINKS,
  type SocialLink,
} from "@/lib/constants";
import { FOOTER_TEXT } from "@/lib/page-text";

/** Contact details, social links and footer words, edited in Sanity under “Contact, social & footer”. */
export type SiteSettings = {
  email: string;
  phone: string;
  basedIn: string;
  availability: string;
  /** Short line under the email in the menu, e.g. "Now booking 2027 & 2028". */
  bookingLine: string;
  socialLinks: readonly SocialLink[];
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
  footerHeading: FOOTER_TEXT.heading,
};

/** `tel:` link for a phone number written for people. */
export const phoneHref = (phone: string) =>
  `tel:${phone.replace(/[^\d+]/g, "")}`;
