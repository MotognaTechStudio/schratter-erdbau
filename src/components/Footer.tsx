import Link from "next/link";
import Image from "next/image";
import { company, mailHref, mapsHref, navLinks, phoneHref } from "@/content/company";

export default function Footer() {
  return (
    <footer className="fuss">
      <div className="fuss-spalten rahmen">
        <div>
          <span className="platte">
            <Image
              src="/images/logo-icon/Schratter-logo-text.png"
              alt="Schratter"
              width={349}
              height={57}
              unoptimized
            />
          </span>
        </div>
        <div>
          <h2>Kontakt</h2>
          <p>
            {company.contact.contactPerson}
            <br />
            <a href={phoneHref}>{company.contact.phone}</a>
            <br />
            <a href={mailHref}>{company.contact.email}</a>
          </p>
        </div>
        <div>
          <h2>Adresse</h2>
          <p>
            {company.name}
            <br />
            <a href={mapsHref} target="_blank" rel="noopener noreferrer">
              {company.address.street}
              <br />
              {company.address.zip} {company.address.city}
            </a>
          </p>
        </div>
        <nav aria-labelledby="fuss-seiten">
          <h2 id="fuss-seiten">Seiten</h2>
          <ul>
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="fuss-recht">
        <ul className="rahmen">
          <li className="md:mr-auto">
            © {new Date().getFullYear()} {company.name}
          </li>
          <li>
            <a href={company.social.facebook} target="_blank" rel="noopener noreferrer">
              Facebook
            </a>
          </li>
          <li>
            <a href={company.social.instagram} target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
          </li>
          <li>
            <Link href="/impressum">Impressum</Link>
          </li>
          <li>
            <Link href="/datenschutz">Datenschutz</Link>
          </li>
          <li>
            <a href="https://motogna.tech/" target="_blank" rel="noopener noreferrer">
              Website by MOTOGNA Tech Studio
            </a>
          </li>
        </ul>
      </div>

      <div className="balken">
        <p className="lema rahmen">{company.slogan}</p>
      </div>
    </footer>
  );
}
