import { activeSocials, site } from "@content/site";
import { SocialIcon } from "./Icons";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <span>© {new Date().getFullYear()} {site.name}</span>
        <div className="footer-social">
          {activeSocials.map((s) => (
            <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer me" aria-label={s.label}>
              <SocialIcon id={s.id} />
            </a>
          ))}
        </div>
        <p className="footer-note">This site counts page views without cookies and does not store IP addresses.</p>
      </div>
    </footer>
  );
}
