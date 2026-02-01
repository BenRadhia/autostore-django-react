import React, { useContext, useState } from "react";
import { CommandeContext } from "../../context/CommandeContext.jsx";
import { useNavigate } from "react-router-dom";

export default function Adresse(){
  const { adresse, setAdresse } = useContext(CommandeContext);
  const [form, setForm] = useState(adresse || { full: "", city:"", postal:"", phone:"" });
  const nav = useNavigate();

  const submit = (e) => {
    e.preventDefault();
    setAdresse(form);
    nav("/commande/paiement");
  };

  return (
    <div className="checkout-page">
      <div className="checkout-card">
        <div className="checkout-header">
          <div>
            <p className="checkout-eyebrow">Étape 1/2</p>
            <h2>Adresse de livraison</h2>
            <p className="checkout-subtitle">Saisissez vos coordonnées pour une livraison rapide.</p>
          </div>
          <div className="checkout-badge">Sécurisé</div>
        </div>

        <form onSubmit={submit} className="checkout-form">
          <label className="checkout-label">
            Adresse complète *
            <input
              value={form.full}
              onChange={e=>setForm({...form, full:e.target.value})}
              placeholder="Ex: 12 rue des Jasmins, étage 2"
              required
            />
          </label>

          <div className="checkout-grid">
            <label className="checkout-label">
              Ville *
              <input
                value={form.city}
                onChange={e=>setForm({...form, city:e.target.value})}
                placeholder="Tunis"
                required
              />
            </label>
            <label className="checkout-label">
              Code postal *
              <input
                value={form.postal}
                onChange={e=>setForm({...form, postal:e.target.value})}
                placeholder="1002"
                required
              />
            </label>
          </div>

          <label className="checkout-label">
            Téléphone *
            <input
              value={form.phone}
              onChange={e=>setForm({...form, phone:e.target.value})}
              placeholder="+216 55 000 000"
              required
            />
          </label>

          <div className="checkout-actions">
            <button type="button" onClick={()=>nav(-1)} className="btn-ghost">Retour</button>
            <button className="btn-primary">Continuer vers paiement</button>
          </div>
        </form>
      </div>
    </div>
  );
}