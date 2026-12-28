import { SITE_SHORT_NAME } from "@/lib/constants";
import { INQUIRY_FIELDS } from "@/lib/inquiry";
import { colors } from "@/lib/theme";

type FieldName = (typeof INQUIRY_FIELDS)[number][0];
export type InquiryValues = Record<FieldName, string>;

const INK = colors.ink;
const PAPER = colors.paper;
/** Solid greys: several mail apps drop rgba(). */
const RULE = "#DEDEDE";
const LABEL_INK = "#767676";

/** Public HTTPS origin that serves `/fonts/*` (not localhost — mail clients must fetch them). */
function fontOrigin() {
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (site?.startsWith("https://")) return site;
  return "https://gkpwebsite-main.vercel.app";
}

/** The site's fonts where a mail app allows them (Apple Mail); elsewhere the nearest installed one. */
const FONT = {
  logo: `'GK Logo','Helvetica Neue',Helvetica,Arial,sans-serif`,
  logoSub: `'GK Logo Sub','Helvetica Neue',Helvetica,Arial,sans-serif`,
  display: `'GK Display',Didot,'Bodoni 72',Georgia,'Times New Roman',serif`,
} as const;

const LABELS = Object.fromEntries(INQUIRY_FIELDS) as Record<FieldName, string>;

function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** One line of the inquiry: the question on the left, the couple's answer on the right. */
function row(name: string, value: string, href?: string) {
  // A long story reads easier in regular weight; short answers stand out in bold.
  const weight = name === LABELS.message ? 400 : 700;
  const text = escapeHtml(value).replace(/\r?\n/g, "<br />");
  return `
          <tr>
            <td class="ask" width="200" valign="top" style="padding:18px 20px 18px 0;border-top:1px solid ${RULE};font-family:${FONT.logoSub};font-size:14px;line-height:24px;color:${LABEL_INK}">${escapeHtml(name)}</td>
            <td class="answer" valign="top" style="padding:18px 0;border-top:1px solid ${RULE};font-family:${weight === 400 ? FONT.logoSub : FONT.logo};font-size:17px;line-height:24px;font-weight:${weight};color:${INK};word-break:break-word">${
              href
                ? `<a href="${escapeHtml(href)}" style="color:${INK};text-decoration:underline">${text}</a>`
                : text
            }</td>
          </tr>`;
}

/** "12 – 14 February 2028", "28 February – 2 March 2028", one day, or "Still deciding". */
function weddingDates({ dateFrom, dateTo }: InquiryValues) {
  if (!dateFrom || !dateTo || dateFrom === dateTo) return dateFrom || dateTo;
  const from = dateFrom.split(" ");
  const to = dateTo.split(" ");
  // Drop from the first date whatever it shares with the second: the year, then the month.
  while (from.length > 1 && from.at(-1) === to.at(-1)) {
    from.pop();
    to.pop();
  }
  return `${from.join(" ")} \u2013 ${dateTo}`;
}

/** Links the handle or profile address a couple typed; anything else stays plain text. */
function instagramHref(value: string) {
  const handle = value
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/[/?].*$/, "");
  return /^[\w.]{1,30}$/.test(handle)
    ? `https://www.instagram.com/${handle}/`
    : undefined;
}

function fontFaceCss(origin: string) {
  return `
    @font-face {
      font-family: 'GK Logo';
      src: url('${origin}/fonts/forma-djr-micro/forma-djr-micro-bold.woff2') format('woff2');
      font-weight: 700;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: 'GK Logo Sub';
      src: url('${origin}/fonts/forma-djr-banner/forma-djr-banner-regular.woff2') format('woff2');
      font-weight: 400;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: 'GK Display';
      src: url('${origin}/fonts/silk-serif/silk-serif-regular.woff2') format('woff2');
      font-weight: 400;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: 'GK Display';
      src: url('${origin}/fonts/silk-serif/silk-serif-italic.woff2') format('woff2');
      font-weight: 400;
      font-style: italic;
      font-display: swap;
    }
  `;
}

/** The same inquiry as plain text, for mail apps that don't show HTML. */
export function buildInquiryEmailText(values: InquiryValues) {
  return [
    `New inquiry from ${values.name || "a couple"}`,
    "",
    ...INQUIRY_FIELDS.filter(([name]) => values[name]).map(
      ([name, title]) => `${title}: ${values[name]}`,
    ),
  ].join("\n");
}

/** HTML for the studio inbox: plain black on white, one line per answer, using the full width. */
export function buildInquiryEmailHtml(values: InquiryValues) {
  const name = values.name || "A couple";
  const dates = weddingDates(values);

  const rows = [
    [LABELS.eventType, values.eventType],
    ["Dates", dates],
    [LABELS.venue, values.venue],
    [LABELS.message, values.message],
    [LABELS.email, values.email, `mailto:${values.email}`],
    [LABELS.phone, values.phone, `tel:${values.phone.replace(/[^\d+]/g, "")}`],
    [LABELS.location, values.location],
    [LABELS.role, values.role],
    [LABELS.instagram, values.instagram, instagramHref(values.instagram)],
    [LABELS.heardFrom, values.heardFrom],
  ]
    .map(([title, value, href]) =>
      title && value ? row(title, value, href) : "",
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="color-scheme" content="light only" />
  <meta name="supported-color-schemes" content="light only" />
  <title>New inquiry</title>
  <style type="text/css">${fontFaceCss(fontOrigin())}
    /* Gmail and Apple Mail turn dates and places into blue links; keep them black. */
    u + #body a, a[x-apple-data-detectors] { color: ${INK} !important; }
    @media (max-width: 520px) {
      .page { padding: 28px 20px 32px !important; }
      .names { font-size: 40px !important; }
      .ask { width: 96px !important; padding-right: 14px !important; font-size: 13px !important; }
      .answer { font-size: 16px !important; }
    }
  </style>
</head>
<body id="body" style="margin:0;padding:0;background:${PAPER};color:${INK};-webkit-font-smoothing:antialiased">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0">
    ${escapeHtml([values.eventType, dates, values.venue].filter(Boolean).join(" \u00b7 ") || "A new inquiry from the website")}
  </div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;background:${PAPER}">
    <tr>
      <td class="page" style="padding:36px 40px 40px">
        <table role="presentation" cellspacing="0" cellpadding="0">
          <tr>
            <td align="center">
              <p style="margin:0;font-family:${FONT.logo};font-size:22px;line-height:1;font-weight:700;letter-spacing:0.02em;text-transform:uppercase;color:${INK}">${escapeHtml(SITE_SHORT_NAME)}</p>
              <p style="margin:6px 0 0;font-family:${FONT.logoSub};font-size:10px;line-height:1;letter-spacing:0.12em;text-transform:uppercase;color:${INK}">Photography</p>
            </td>
          </tr>
        </table>

        <p style="margin:48px 0 0;font-family:${FONT.logoSub};font-size:16px;line-height:1.4;color:${LABEL_INK}">New wedding inquiry from</p>
        <h1 class="names" style="margin:8px 0 36px;font-family:${FONT.display};font-size:56px;line-height:1.1;font-weight:400;letter-spacing:-0.01em;color:${INK};word-break:break-word">${escapeHtml(name)}</h1>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;border-bottom:1px solid ${RULE}">${rows}
        </table>

        <p style="margin:28px 0 0;font-family:${FONT.logoSub};font-size:15px;line-height:1.5;color:${INK}">To answer, just reply to this email. It goes straight to ${escapeHtml(name)}.</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
