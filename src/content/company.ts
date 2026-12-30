export const company = {
  name: "Schratter Erdbau GmbH",
  slogan: "Ihr Partner am Bau",
  founded: 1983,
  founders: "Hugo und Brigitte Schratter",
  currentManagement: {
    since: 2010,
    names: "Petra Zerner und Manfred Zerner",
  },
  address: {
    street: "Pötschenweg 1",
    zip: "8605",
    city: "Kapfenberg",
    country: "Österreich",
  },
  contact: {
    phone: "+43 664 20 50 460",
    email: "office@schratter-erdbau.at",
    contactPerson: "Petra Zerner",
  },
  legal: {
    uid: "ATU 6808 1201",
    fn: "400025y",
    court: "Bezirksgericht Bruck/Mur",
    trade: "Güterbeförderung, Teilgewerbe Erdbau",
  },
  social: {
    facebook: "https://www.facebook.com/Schratter.Erdbau",
    instagram: "https://www.instagram.com/schrattererdbaugmbh/",
  },
};

export const phoneHref = `tel:${company.contact.phone.replace(/\s/g, "")}`;
export const mailHref = `mailto:${company.contact.email}`;
export const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${company.name}, ${company.address.street}, ${company.address.zip} ${company.address.city}`
)}`;

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/leistungen", label: "Leistungen" },
  { href: "/fuhrpark", label: "Fuhrpark" },
  { href: "/galerie", label: "Baustellen" },
  { href: "/ueber-uns", label: "Betrieb" },
  { href: "/jobs", label: "Jobs" },
  { href: "/kontakt", label: "Kontakt" },
];
