import { Link } from "react-router-dom";
import { INSTAGRAM_URL, SITE_URL, ENDERECO, TELEFONES_FIXOS, EMAIL_COMERCIAL } from "../../config/radio";
import { useApiResource } from "../../hooks/useApiResource";
import { pick, formatDate } from "../../utils/format";
import "./Footer.css";

export default function Footer() {
  const { data } = useApiResource("noticias");
  const footerNews = (data || []).slice(0, 3).map((n) => ({
    id: pick(n, ["id", "_id"]),
    titulo: pick(n, ["titulo", "nome"], "Sem título"),
  }));

  return (
    <footer className="tfm-footer">
      <div className="tfm-footer-grid">
        <div>
          <h2 className="tfm-footer-brand">TOP FM</h2>
          <p className="tfm-footer-text">
            A rádio que toca os maiores sucessos sertanejos, informação e entretenimento direto de Bauru.
          </p>
          <div className="tfm-footer-social">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="tfm-footer-social-btn">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg>
            </a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="tfm-footer-social-btn">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z" /></svg>
            </a>
            <a href="https://wa.me/5511999991013" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="tfm-footer-social-btn">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.71.45 3.38 1.3 4.85L2 22l5.36-1.4a9.9 9.9 0 0 0 4.68 1.19h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.86 9.86 0 0 0 12.04 2m0 1.8c2.19 0 4.24.85 5.79 2.4a8.13 8.13 0 0 1 2.4 5.79c0 4.51-3.67 8.18-8.19 8.18a8.2 8.2 0 0 1-4.16-1.14l-.3-.17-3.18.83.85-3.1-.19-.32a8.13 8.13 0 0 1-1.25-4.35c0-4.51 3.67-8.18 8.18-8.18M8.53 6.87c-.16 0-.43.06-.65.3-.22.24-.86.84-.86 2.05s.88 2.38 1 2.54c.13.17 1.72 2.77 4.28 3.77 2.13.84 2.57.68 3.03.63.46-.05 1.5-.61 1.71-1.2.21-.59.21-1.09.15-1.2-.06-.11-.23-.17-.48-.3-.25-.13-1.5-.74-1.73-.82-.23-.09-.4-.13-.57.13-.17.25-.65.82-.8.99-.15.17-.29.19-.54.06-.25-.13-1.06-.39-2.02-1.24-.75-.67-1.25-1.5-1.4-1.75-.15-.25-.02-.39.11-.51.11-.11.25-.29.38-.44.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.57-1.4-.8-1.9-.19-.46-.39-.44-.57-.45z" /></svg>
            </a>
          </div>
        </div>

        <div>
          <h3 className="tfm-footer-heading">Links</h3>
          <div className="tfm-footer-links">
            <Link to="/">Início</Link>
            <Link to="/noticias">Notícias</Link>
            <Link to="/programas">Programas</Link>
            <Link to="/programacao">Programação</Link>
            <Link to="/equipe">Equipe</Link>
            <Link to="/quem-somos">Quem Somos</Link>
            <Link to="/contato">Contato</Link>
          </div>
        </div>

        <div>
          <h3 className="tfm-footer-heading">Últimas notícias</h3>
          <div className="tfm-footer-news">
            {footerNews.map((item) => (
              <Link key={item.id} to={`/noticias/${item.id}`} className="tfm-footer-news-item">
                <span className="tfm-footer-news-thumb" />
                <span>{item.titulo}</span>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="tfm-footer-heading">Contato</h3>
          <div className="tfm-footer-contact">
            <span>{ENDERECO}</span>
            <span>{TELEFONES_FIXOS}</span>
            <a href={`mailto:${EMAIL_COMERCIAL}`}>{EMAIL_COMERCIAL}</a>
          </div>
        </div>
      </div>
      <div className="tfm-footer-bottom">
        © {new Date().getFullYear()} Top FM Bauru — 101,3 MHz ·{" "}
        <a href={SITE_URL} target="_blank" rel="noopener noreferrer">
          {SITE_URL.replace("https://", "")}
        </a>
      </div>
    </footer>
  );
}
