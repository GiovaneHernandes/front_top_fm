import { useState } from "react";
import { CONTATOS_COMERCIAL, CONTATO_EVENTOS, EMAIL_COMERCIAL, ENDERECO, TELEFONES_FIXOS } from "../../config/radio";
import "./Contato.css";

export default function Contato() {
  const [form, setForm] = useState({ nome: "", email: "", mensagem: "" });

  function setField(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  // Sem rota de envio documentada: preparamos a mensagem para WhatsApp/e-mail,
  // nunca simulamos um envio real.
  function sendWhatsApp() {
    const text = encodeURIComponent(
      `Olá! Meu nome é ${form.nome || "-"}. E-mail: ${form.email || "-"}. Mensagem: ${form.mensagem || "-"}`
    );
    window.open(`https://wa.me/${CONTATOS_COMERCIAL[0].tel}?text=${text}`, "_blank");
  }

  function sendEmail() {
    const subject = encodeURIComponent("Contato via site — Top FM");
    const body = encodeURIComponent(`Nome: ${form.nome}\nE-mail: ${form.email}\nMensagem: ${form.mensagem}`);
    window.location.href = `mailto:${EMAIL_COMERCIAL}?subject=${subject}&body=${body}`;
  }

  return (
    <>
      <section className="tfm-page-hero">
        <h1 className="tfm-page-hero-title">Contato</h1>
      </section>
      <section className="tfm-contato-page">
        <div className="tfm-contato-inner">
          <div className="tfm-contato-card">
            <h2 className="tfm-contato-heading">Fale com a gente</h2>
            <p className="tfm-contato-text">
              <strong>Endereço:</strong> {ENDERECO}
              <br />
              <strong>Telefones:</strong> {TELEFONES_FIXOS}
              <br />
              <strong>E-mail:</strong> {EMAIL_COMERCIAL}
              <br />
              <strong>Instagram:</strong> @TOPFMBAURU
              <br />
              <strong>Atendimento comercial:</strong> segunda a sexta, horário comercial
            </p>

            <h2 className="tfm-contato-heading" style={{ marginTop: 28 }}>
              Comercial
            </h2>
            {CONTATOS_COMERCIAL.map((c) => (
              <div key={c.tel} className="tfm-contato-row">
                <span>{c.nome}</span>
                <a href={`https://wa.me/${c.tel}`} target="_blank" rel="noopener noreferrer" className="tfm-contato-whats-btn">
                  WhatsApp {c.telFormatado}
                </a>
              </div>
            ))}

            <h2 className="tfm-contato-heading" style={{ marginTop: 28 }}>
              Eventos
            </h2>
            <div className="tfm-contato-row">
              <span>{CONTATO_EVENTOS.nome}</span>
              <a
                href={`https://wa.me/${CONTATO_EVENTOS.tel}`}
                target="_blank"
                rel="noopener noreferrer"
                className="tfm-contato-whats-btn"
              >
                WhatsApp {CONTATO_EVENTOS.telFormatado}
              </a>
            </div>
          </div>

          <div className="tfm-contato-card">
            <h2 className="tfm-contato-heading">Enviar mensagem</h2>
            <p className="tfm-contato-hint">
              Sua mensagem é preparada para o WhatsApp ou seu e-mail — nada é enviado automaticamente por aqui.
            </p>
            <div className="tfm-contato-field">
              <label htmlFor="contato-nome">Nome</label>
              <input id="contato-nome" type="text" value={form.nome} onChange={(e) => setField("nome", e.target.value)} />
            </div>
            <div className="tfm-contato-field">
              <label htmlFor="contato-email">E-mail</label>
              <input id="contato-email" type="email" value={form.email} onChange={(e) => setField("email", e.target.value)} />
            </div>
            <div className="tfm-contato-field">
              <label htmlFor="contato-msg">Mensagem</label>
              <textarea id="contato-msg" rows={5} value={form.mensagem} onChange={(e) => setField("mensagem", e.target.value)} />
            </div>
            <div className="tfm-contato-actions">
              <button type="button" onClick={sendWhatsApp} className="tfm-contato-btn tfm-contato-btn-primary">
                Enviar por WhatsApp
              </button>
              <button type="button" onClick={sendEmail} className="tfm-contato-btn tfm-contato-btn-secondary">
                Enviar por e-mail
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
