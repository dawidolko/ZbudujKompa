/*
 * The footer's support block: one more ruled row of the title block, with a
 * heading and one short line in the narrow cell and GitHub Sponsors and Buy
 * Coffee as two equal buttons in the wide one. Both open in a new tab, which
 * the hidden text announces to screen readers. Side by side where the cell is
 * wide enough, stacked otherwise, and a label never wraps. The data-support
 * attributes mark the two links for the checks.
 */

import { SupportIcon } from '@/components/ui/SupportIcon';
import type { Dictionary } from '@/i18n';
import { site } from '@/lib/site';

export function SupportLinks({ dict }: { dict: Dictionary }) {
  const newTab = ` ${dict.support.newTab}`;
  return (
    <section
      aria-labelledby="footer-support-title"
      className="grid grid-cols-[minmax(0,1fr)] border-x border-b border-border-default lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]"
    >
      <div className="border-b border-border-default p-4 lg:border-r lg:border-b-0">
        <h2 id="footer-support-title" className="spec-label mb-2 text-text-primary">
          {dict.support.title}
        </h2>
        <p className="text-sm text-text-secondary">{dict.support.pitch}</p>
      </div>
      <div className="flex items-center p-4">
        <ul className="support-links" role="list">
          <li>
            <a
              className="support-choice btn-pin"
              href={site.sponsorUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-support="sponsors"
            >
              <SupportIcon name="github" />
              <span>GitHub Sponsors</span>
              <span className="support-heart">
                <SupportIcon name="heart" size={14} />
              </span>
              <span className="sr-only">{newTab}</span>
            </a>
          </li>
          <li>
            <a
              className="support-choice btn-pin"
              href={site.coffeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-support="coffee"
            >
              <SupportIcon name="cup" />
              <span>Buy Coffee</span>
              <span className="sr-only">{newTab}</span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
