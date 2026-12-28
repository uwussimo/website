"use client";

import { useEffect, useState } from "react";
import { getCalApi } from "@calcom/embed-react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon } from "@hugeicons/core-free-icons";

const EVENT = "usufdev/book";
const NAMESPACE = "book";

/**
 * Opens the Cal.com calendar over the page. Until the calendar has loaded,
 * or if something blocks it, it is a plain link to the same calendar.
 */
export function BookButton() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    getCalApi({ namespace: NAMESPACE }).then((cal) =>
      cal("ui", {
        theme: "light",
        hideEventTypeDetails: false,
        layout: "month_view",
      }),
    );
    // the api answers before its script has arrived; the popup's element
    // only exists once the script has really run
    customElements.whenDefined("cal-modal-box").then(() => {
      if (mounted) setReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <a
      href={`https://cal.com/${EVENT}`}
      target="_blank"
      rel="noopener noreferrer"
      className="btn-primary"
      onClick={(event) => ready && event.preventDefault()}
      {...(ready && {
        "data-cal-namespace": NAMESPACE,
        "data-cal-link": EVENT,
        "data-cal-config":
          '{"layout":"month_view","useSlotsViewOnSmallScreen":"true","theme":"light"}',
      })}
    >
      <HugeiconsIcon icon={Calendar03Icon} className="size-4" />
      Book a call
    </a>
  );
}
