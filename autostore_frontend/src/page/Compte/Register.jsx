import React, { useState, useContext } from "react";
import { AuthContext } from "../../context/AuthContext.jsx";
import { useNavigate, Link } from "react-router-dom";

export default function Register(){
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const { register } = useContext(AuthContext);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    try {
      await register({ email, username, password });
      nav("/profil");
    } catch (err) {
      setError("Impossible de créer le compte. Vérifiez vos informations.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-back">
          <Link to="/" className="auth-back-link">← Retour</Link>
          <span className="auth-brand">AutoStore</span>
        </div>

        <h1 className="auth-title">Créer un compte</h1>
        <p className="auth-subtitle">
          Rejoignez AutoStore pour suivre vos commandes et accéder aux offres.
        </p>

        <form className="auth-form" onSubmit={submit}>
          <label className="auth-label">
            Nom d'utilisateur *
            <input
              className="auth-input"
              value={username}
              onChange={(e)=>setUsername(e.target.value)}
              placeholder="Votre pseudo"
              required
            />
          </label>

          <label className="auth-label">
            Email *
            <input
              className="auth-input"
              type="email"
              value={email}
              onChange={(e)=>setEmail(e.target.value)}
              placeholder="votre@email.com"
              required
            />
          </label>

          <label className="auth-label">
            Mot de passe *
            <input
              className="auth-input"
              type="password"
              value={password}
              onChange={(e)=>setPassword(e.target.value)}
              placeholder="Au moins 8 caractères"
              required
            />
          </label>

          <label className="auth-label">
            Confirmer le mot de passe *
            <input
              className="auth-input"
              type="password"
              value={confirm}
              onChange={(e)=>setConfirm(e.target.value)}
              placeholder="Répétez le mot de passe"
              required
            />
          </label>

          {error && <div className="auth-error">{error}</div>}

          <button className="auth-submit" type="submit">S'inscrire</button>

          <div className="auth-separator">
            <span>ou</span>
          </div>

          <button className="auth-provider" type="button">
            <span className="auth-provider-ico">G</span>
            Continuer avec Google
          </button>
        </form>

        <div className="auth-links-row" style={{ justifyContent: "space-between" }}>
          <Link to="/login" className="auth-link">Déjà un compte ? Connectez-vous</Link>
          <Link to="/aide" className="auth-link">Besoin d'aide ?</Link>
        </div>
      </div>
    </div>
  );
}