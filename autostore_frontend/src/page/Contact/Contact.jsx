import React, { useState } from "react";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const submit = (e) => {
    e.preventDefault();
    alert("Message envoyé ! Nous revenons vers vous au plus vite.");
  };

  return (
    <div className="contact-page">
      <div className="contact-head">
        <h1>Aide & Contact</h1>
        <p>Une question ? Besoin d’aide ? Envoyez-nous un message, notre équipe vous répond dans les plus brefs délais.</p>
      </div>

      <div className="contact-card">
        <form className="contact-form" onSubmit={submit}>
          <label className="contact-label">
            Votre nom
            <input
              type="text"
              placeholder="Ex : Chaima Ben Radhia"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </label>

          <label className="contact-label">
            Votre email
            <input
              type="email"
              placeholder="example@email.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>

          <label className="contact-label">
            Message
            <textarea
              placeholder="Décrivez votre demande..."
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              required
            />
          </label>

          <button type="submit" className="contact-submit">Envoyer</button>
        </form>
      </div>
    </div>
  );
}

