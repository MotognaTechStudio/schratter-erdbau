"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { company, navLinks, phoneHref } from "@/content/company";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  const links = navLinks.map((link) => (
    <Link
      key={link.href}
      href={link.href}
      aria-current={pathname === link.href ? "page" : undefined}
      onClick={() => setIsMenuOpen(false)}
    >
      {link.label}
    </Link>
  ));

  return (
    <header className="kopf">
      <div className="kopfzeile rahmen">
        <Link href="/" className="marke" onClick={() => setIsMenuOpen(false)}>
          <Image
            className="marke-icon"
            src="/images/logo-icon/Schratter-icon.png"
            alt=""
            width={100}
            height={100}
            unoptimized
            priority
          />
          <Image
            className="marke-wort"
            src="/images/logo-icon/Schratter-logo-text.png"
            alt="Schratter"
            width={349}
            height={57}
            unoptimized
            priority
          />
          <span>ERDBAU GmbH</span>
        </Link>

        <nav className="hauptnav" aria-label="Hauptnavigation">
          {links}
        </nav>

        <a className="btn" href={phoneHref}>
          {company.contact.phone}
        </a>

        <button
          type="button"
          className="menuetaste"
          aria-expanded={isMenuOpen}
          aria-controls="mobilnav"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? "Schließen" : "Menü"}
        </button>
      </div>

      <nav
        id="mobilnav"
        className="mobilnav"
        aria-label="Mobile Navigation"
        hidden={!isMenuOpen}
      >
        <div className="rahmen">{links}</div>
      </nav>
    </header>
  );
}
