import { mailHref, phoneHref } from "@/content/company";

/** Barra fija de llamada, solo en móvil. */
export default function CallBar() {
  return (
    <div className="anrufleiste">
      <a className="btn" href={phoneHref}>
        Jetzt anrufen
      </a>
      <a className="btn btn-weiss" href={mailHref}>
        E-Mail
      </a>
    </div>
  );
}
