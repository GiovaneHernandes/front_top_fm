import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { usePlayer } from "../../context/PlayerContext";
import "./Header.css";

const NAV_ITEMS = [
  { to: "/", label: "Início", end: true },
  { to: "/noticias", label: "Notícias" },
  { to: "/programas", label: "Programas" },
  { to: "/programacao", label: "Programação" },
  { to: "/equipe", label: "Equipe" },
  { to: "/quem-somos", label: "Quem Somos" },
  { to: "/contato", label: "Contato" },
];

function Marca() {
  return (
    <>
      <img src="/logo.png" alt="" className="tfm-header-logo" />
      <span className="tfm-header-wordmark">
        <span className="tfm-header-name">TOP FM</span>
        <span className="tfm-header-dial">
          101,3 <em>MHz</em>
        </span>
      </span>
    </>
  );
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { playing, alternar, streamConfigurado } = usePlayer();
  const location = useLocation();
  const close = () => setMenuOpen(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // A borda vermelha só aparece depois que a página rola — em repouso a barra
  // fica encostada no conteúdo, sem moldura.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Trava a rolagem do fundo enquanto o menu mobile está aberto.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  function ouvirAoVivo() {
    close();
    alternar();
  }

  const botaoAoVivo = (extraStyle) => (
    <button
      type="button"
      className={`tfm-ao-vivo ${playing ? "tfm-ao-vivo--no-ar" : ""}`}
      style={extraStyle}
      onClick={ouvirAoVivo}
      disabled={!streamConfigurado}
      title={streamConfigurado ? undefined : "URL do stream ainda não configurada"}
    >
      <span className="tfm-ao-vivo-dot" />
      {playing ? "Pausar" : "Ouvir ao vivo"}
    </button>
  );

  return (
    <>
      <header className={`tfm-header ${scrolled ? "tfm-header--scrolled" : ""}`}>
        <div className="tfm-header-inner">
          <Link to="/" className="tfm-header-brand" onClick={close} aria-label="Top FM Bauru, início">
            <Marca />
          </Link>

          <nav className="tfm-header-nav-desktop" aria-label="Navegação principal">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {botaoAoVivo()}

          <button
            type="button"
            className="tfm-header-toggle"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {menuOpen ? (
                <>
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </>
              ) : (
                <>
                  <path d="M4 6h16" />
                  <path d="M4 12h16" />
                  <path d="M4 18h16" />
                </>
              )}
            </svg>
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="tfm-header-mobile-menu">
          <div className="tfm-header-mobile-top">
            <span className="tfm-header-brand">
              <Marca />
            </span>
            <button type="button" aria-label="Fechar menu" onClick={close} className="tfm-header-toggle">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={close}
              className={({ isActive }) => `tfm-header-mobile-link ${isActive ? "active" : ""}`}
            >
              {item.label}
            </NavLink>
          ))}
          {botaoAoVivo({ marginTop: 20, justifyContent: "center" })}
        </div>
      )}
    </>
  );
}