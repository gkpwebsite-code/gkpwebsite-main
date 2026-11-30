import type { SchemaTypeDefinition } from "sanity";
import { aboutPage } from "./aboutPage";
import { couple } from "./couple";
import { faqPage } from "./faqPage";
import { inquirePage } from "./inquirePage";
import { privacyPage, termsPage } from "./legalPages";
import { notFoundPage } from "./notFoundPage";
import { seoSettings } from "./seoSettings";
import { siteSettings } from "./siteSettings";
import { testimonialsPage } from "./testimonialsPage";

export const schemaTypes: SchemaTypeDefinition[] = [
  couple,
  aboutPage,
  inquirePage,
  testimonialsPage,
  faqPage,
  privacyPage,
  termsPage,
  notFoundPage,
  siteSettings,
  seoSettings,
];
