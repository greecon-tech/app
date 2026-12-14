import Link from "next/link";
import { ReactNode } from "react";

/** "Eridon Manuka" becomes "EM". A name with one word, or none, still gets a mark. */
export function initialsOf(name: string): string {
  const words = name.split(/[\s@._-]+/).filter(Boolean);
  const first = words[0] ?? "G";
  const last = words.length > 1 ? (words[words.length - 1] ?? first) : undefined;
  return [first, last]
    .filter((word): word is string => word !== undefined)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

/**
 * The person's menu: a small mark with their initials (and, with room, their name and role), opening to Account, Help and Log out.
 * It is a disclosure, so it works before the page's script has loaded and with the keyboard alone.
 */
export function UserMenu({ name, role, email, logout }: { name: string; role: string; email?: string; logout?: ReactNode }) {
  return (
    <details className="user-menu">
      <summary aria-label={`${name}, ${role}. Account menu`}>
        {/* The words a person sees must be in the accessible name, in order (WCAG 2.5.3, "Label in Name"). The initials are a picture of the name, not
            more words, so they are drawn from an attribute (see .user-menu__mark in globals.css) and are not text; and the name and the role are
            separated by a space, so that they are two words and not one. */}
        <span className="user-menu__mark" data-initials={initialsOf(name)} aria-hidden="true" />
        <span className="user-menu__who">
          <strong>{name}</strong> <span>{role}</span>
        </span>
      </summary>
      <div className="user-menu__panel">
        <p className="user-menu__id">
          <strong>{name}</strong>
          <span>{email ?? role}</span>
          {email ? <span>{role}</span> : null}
        </p>
        <Link href="/settings">Account</Link>
        <Link href="/help">Help</Link>
        {logout}
      </div>
    </details>
  );
}
