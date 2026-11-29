import Link from "next/link";
import type { StrengthCopy } from "@/lib/services/landing/strength";

type LinkItem = { href: string; label: string };

export function StrengthSections({
  copy,
  pageLinks = [],
}: {
  copy: StrengthCopy;
  pageLinks?: LinkItem[];
}) {
  return (
    <>
      <section id="who-its-for" className="mt-16">
        <h2 className="display text-2xl text-[var(--ink)] md:text-3xl">{copy.whoHeading}</h2>
        <div className="mt-4 max-w-3xl space-y-4 text-sm leading-relaxed text-[var(--ink-soft)] md:text-base">
          {copy.who.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <section id="process" className="mt-16">
        <h2 className="display text-2xl text-[var(--ink)] md:text-3xl">{copy.processHeading}</h2>
        <ol className="mt-4 max-w-3xl list-decimal space-y-3 ps-5 text-sm leading-relaxed text-[var(--ink-soft)] md:text-base">
          {copy.process.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      {copy.aftercare && copy.aftercare.length > 0 ? (
        <section id="aftercare" className="mt-16">
          <h2 className="display text-2xl text-[var(--ink)] md:text-3xl">{copy.aftercareHeading}</h2>
          <ul className="mt-4 max-w-3xl list-disc space-y-2 ps-5 text-sm leading-relaxed text-[var(--ink-soft)] md:text-base">
            {copy.aftercare.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section id="healing" className="mt-16">
        <h2 className="display text-2xl text-[var(--ink)] md:text-3xl">{copy.healingHeading}</h2>
        <div className="mt-4 max-w-3xl space-y-4 text-sm leading-relaxed text-[var(--ink-soft)] md:text-base">
          {copy.healing.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      {pageLinks.length > 0 ? (
        <section className="mt-16">
          <h2 className="display text-2xl text-[var(--ink)] md:text-3xl">{copy.pagesHeading}</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {pageLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="font-semibold text-gold hover:text-gold-bright">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
