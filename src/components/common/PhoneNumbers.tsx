import { Fragment } from "react";
import { phoneHref, phoneNumbers } from "@/lib/site-settings";

/** The studio's numbers with a slash between them, each one its own link to call. */
export default function PhoneNumbers({
  phone,
  className,
}: {
  phone: string;
  className?: string;
}) {
  return phoneNumbers(phone).map((number, index) => (
    <Fragment key={number}>
      {index > 0 && " / "}
      <a href={phoneHref(number)} className={className}>
        {/* A number never breaks in the middle; a second one drops to the next line instead. */}
        <span className="whitespace-nowrap">{number}</span>
      </a>
    </Fragment>
  ));
}
