import React, { useState, useContext } from "react";
import { AuthContext } from "../../context/AuthContext.jsx";
import { useNavigate, Link } from "react-router-dom";

export default function Login(){
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useContext(AuthContext);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
      nav("/profil");
    } catch (err) {
      setError("Identifiants invalides. Vérifiez votre email ou mot de passe.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-back">
          <Link to="/" className="auth-back-link">← Retour</Link>
          <span className="auth-brand">AutoStore</span>
        </div>

        <h1 className="auth-title">Connexion</h1>
        <p className="auth-subtitle">
          Connectez-vous pour accéder à votre compte et suivre vos commandes.
        </p>

        <form className="auth-form" onSubmit={submit}>
          <label className="auth-label">
            Email *
            <input
              className="auth-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Votre mot de passe"
              required
            />
          </label>

          {error && <div className="auth-error">{error}</div>}

          <button className="auth-submit" type="submit">Continuer</button>

          <div className="auth-links-row">
            <Link to="/aide" className="auth-link">Avez-vous besoin d'aide ?</Link>
            <Link to="/reset" className="auth-link">Mot de passe oublié</Link>
          </div>

          <div className="auth-separator">
            <span>ou</span>
          </div>

          <button className="auth-provider" type="button">
            <span className="auth-provider-ico">G</span>
            Se connecter avec Google
          </button>
        </form>

        <Link to="/register" className="auth-secondary">Créer un compte</Link>
      </div>
    </div>
  );
}