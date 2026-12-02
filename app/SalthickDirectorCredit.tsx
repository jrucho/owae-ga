"use client";

import { useEffect, useRef } from "react";
import { salthick } from "@/lib/salthick";
import { translator } from "@/lib/site-copy";
import type { SiteLocale } from "@/lib/site-language";
import styles from "./SalthickFeature.module.css";

export default function SalthickDirectorCredit({ locale }: { locale: SiteLocale }) {
  const creditRef = useRef<HTMLDetailsElement>(null);
  const { director } = salthick.film;

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      const credit = creditRef.current;
      if (credit?.open && event.target instanceof Node && !credit.contains(event.target)) {
        credit.open = false;
      }
    }

    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  return (
    <div className={styles.directorCredit}>
      <span>{translator(locale)("Directed by")}</span>
      <details
        ref={creditRef}
        className={styles.director}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !event.currentTarget.open) return;
          event.preventDefault();
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }}
      >
        <summary>
          {director.name}
          <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="m2 4 4 4 4-4" /></svg>
        </summary>
        <ul className={styles.directorLinks}>
          {director.socials.map(({ label, href }) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noreferrer">
                {label}
                <svg className="external-arrow" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                  <path d="M3 9 9 3M4 3h5v5" />
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
