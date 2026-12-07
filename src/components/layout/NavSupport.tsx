'use client';

/*
 * The support entry of the header strip: one more cell, a heart with
 * "Wesprzyj" / "Support", that opens a small sheet with GitHub Sponsors and
 * Buy Coffee. A mouse opens it after a short hover and closes it a moment
 * after leaving; keyboard focus and a click or tap open it too. Escape, a
 * click elsewhere or focus leaving the widget close it, and Escape returns
 * focus to the cell. Up to 1279 px the cell shows only the heart, with the
 * label kept for screen readers and in the title, and below 768 px it is not
 * shown at all: the menu panel ends with MenuSupport instead, the same two
 * options as full-width buttons.
 */

import { useEffect, useRef, useState } from 'react';
import { SupportIcon, type SupportIconName } from '@/components/ui/SupportIcon';
import type { Dictionary } from '@/i18n';
import { site } from '@/lib/site';

type SupportText = Dictionary['support'];

const OPTIONS: {
  key: string;
  href: string;
  icon: SupportIconName;
  name: string;
  note: 'sponsorsNote' | 'coffeeNote';
}[] = [
  {
    key: 'sponsors',
    href: site.sponsorUrl,
    icon: 'github',
    name: 'GitHub Sponsors',
    note: 'sponsorsNote',
  },
  { key: 'coffee', href: site.coffeeUrl, icon: 'cup', name: 'Buy Coffee', note: 'coffeeNote' },
];

function SupportOptions({ text }: { text: SupportText }) {
  return (
    <>
      <p className="support-panel-pitch">{text.panelPitch}</p>
      {OPTIONS.map((option) => (
        <a
          key={option.key}
          className="support-option"
          href={option.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          <SupportIcon name={option.icon} size={22} />
          <span className="support-option-text">
            <strong>{option.name}</strong>
            <small>{text[option.note]}</small>
          </span>
          <span className="sr-only"> {text.newTab}</span>
        </a>
      ))}
    </>
  );
}

export function NavSupport({ text }: { text: SupportText }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const returning = useRef(false);

  function set(next: boolean) {
    window.clearTimeout(timer.current);
    setOpen(next);
  }

  function later(next: boolean) {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(next), next ? 150 : 250);
  }

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      set(false);
      returning.current = true;
      button.current?.focus();
      returning.current = false;
    }
    function onClick(event: MouseEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) set(false);
    }
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <div
      ref={root}
      className="nav-support"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') later(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') later(false);
      }}
      onFocus={(event) => {
        const from = event.relatedTarget instanceof Node ? event.relatedTarget : null;
        const pill = button.current;
        if (
          pill &&
          !returning.current &&
          (event.target as Node) === pill &&
          !root.current?.contains(from) &&
          pill.matches(':focus-visible')
        ) {
          set(true);
        }
      }}
      onBlur={(event) => {
        const to = event.relatedTarget instanceof Node ? event.relatedTarget : null;
        if (!root.current?.contains(to)) set(false);
      }}
    >
      <button
        ref={button}
        type="button"
        className="support-pill focus-ring-inset"
        aria-expanded={open}
        aria-controls="nav-support-panel"
        title={text.navTitle}
        onClick={() => set(!open)}
      >
        <span className="support-heart">
          <SupportIcon name="heart" size={16} />
        </span>
        <span className="support-pill-label">{text.navLabel}</span>
      </button>
      <div id="nav-support-panel" className="support-panel" hidden={!open}>
        <SupportOptions text={text} />
      </div>
    </div>
  );
}

export function MenuSupport({ text }: { text: SupportText }) {
  return (
    <div className="menu-support" role="group" aria-labelledby="menu-support-title">
      <p className="spec-label menu-support-title" id="menu-support-title">
        <span className="support-heart">
          <SupportIcon name="heart" size={14} />
        </span>
        {text.navLabel}
      </p>
      <SupportOptions text={text} />
    </div>
  );
}
