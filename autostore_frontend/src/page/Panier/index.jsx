import React, { useEffect, useState, useContext } from "react";
import { fetchPanierItems, updatePanierItem, deletePanierItem } from "../../services/api.js";
import { AuthContext } from "../../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

export default function Panier(){
  const { token, user } = useContext(AuthContext);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  const readLocalCart = () => {
    const userKey = user?.email || user?.username || "guest";
    try { return JSON.parse(localStorage.getItem(`cart_${userKey}`)) || []; }
    catch { return []; }
  };

  const writeLocalCart = (list) => {
    const userKey = user?.email || user?.username || "guest";
    localStorage.setItem(`cart_${userKey}`, JSON.stringify(list));
    setItems(list);
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (token) {
          const data = await fetchPanierItems(token);
          setItems(Array.isArray(data) ? data : data?.results || []);
        } else {
          setItems(readLocalCart());
        }
      } catch (e) {
        console.error(e);
        // fallback local si API échoue
        setItems(readLocalCart());
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const changeQty = async (id, newQty) => {
    try {
      // S'assurer que la quantité est un nombre valide et au moins 1
      newQty = Math.max(1, parseInt(newQty, 10) || 1);
      
      // Sauvegarder l'ancien état pour le restaurer en cas d'erreur
      const oldItems = [...items];
      
      // Mise à jour optimiste de l'interface utilisateur
      setItems(prevItems => 
        prevItems.map(item => 
          item.id === id ? { 
            ...item, 
            quantite: newQty,  // Utiliser la même propriété partout
            quantity: newQty   // Pour la rétrocompatibilité
          } : item
        )
      );

      if (!token) {
        // Mise à jour du panier local
        const updated = readLocalCart().map(it => 
          it.id === id ? { ...it, quantite: newQty } : it
        );
        writeLocalCart(updated);
        return;
      }

      console.log('Envoi de la requête de mise à jour:', { id, quantity: newQty });
      
      // Envoyer la requête de mise à jour au serveur et attendre la réponse
      const response = await updatePanierItem(id, { quantity: newQty }, token);
      
      // Mettre à jour l'état avec la réponse du serveur pour s'assurer de la synchronisation
      if (response) {
        setItems(prevItems => 
          prevItems.map(item => 
            item.id === id ? { 
              ...item,
              quantite: response.quantity || newQty,
              quantity: response.quantity || newQty
            } : item
          )
        );
      }
      
      console.log('Quantité mise à jour avec succès:', response);
      
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la quantité:', error);
      
      // Restaurer l'ancien état en cas d'erreur
      setItems(oldItems);
      
      // Afficher un message d'erreur plus détaillé
      let errorMessage = "Une erreur est survenue lors de la mise à jour de la quantité";
      
      if (error.response) {
        // Erreur avec une réponse du serveur (4xx, 5xx)
        errorMessage = error.response.data?.error || 
                      error.response.data?.message || 
                      error.response.statusText || 
                      errorMessage;
      } else if (error.request) {
        // La requête a été faite mais aucune réponse n'a été reçue
        errorMessage = "Le serveur ne répond pas. Veuillez vérifier votre connexion.";
      } else {
        // Erreur lors de la configuration de la requête
        errorMessage = error.message || errorMessage;
      }
      
      alert(`Erreur: ${errorMessage}`);
      
      // Tenter de recharger le panier depuis le serveur
      try {
        const data = await fetchPanierItems(token);
        setItems(Array.isArray(data) ? data : data?.results || []);
      } catch (e) {
        console.error('Impossible de recharger le panier:', e);
      }
    }
  };

  const remove = async (id) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet article du panier ?")) {
      return;
    }

    // Mise à jour optimiste de l'interface utilisateur
    setItems(prevItems => prevItems.filter(item => item.id !== id));
    
    if (!token) {
      // Mise à jour du panier local
      const updated = readLocalCart().filter(it => it.id !== id);
      writeLocalCart(updated);
      return;
    }

    try {
      await deletePanierItem(id, token);
      // La suppression a réussi, l'état est déjà mis à jour de manière optimiste
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'article:', error);
      
      // Annuler la mise à jour optimiste en cas d'erreur
      try {
        const data = await fetchPanierItems(token);
        setItems(Array.isArray(data) ? data : data?.results || []);
      } catch (e) {
        console.error('Erreur lors du rechargement du panier:', e);
        alert("Une erreur est survenue lors de la suppression de l'article. Veuillez réessayer.");
      }
    }
  };

  const total = items.reduce((acc, i) => acc + (i.prix || i.price || 0) * (i.quantite || i.quantity || 1), 0);

  if (loading) return <div className="card">Chargement panier...</div>;

  return (
    <div>
      <h2>Mon panier</h2>
      {items.length === 0 ? (
        <div className="card">Votre panier est vide.</div>
      ) : (
        <div>
          {items.map(it => (
            <div key={it.id} className="panier-item card">
              <div style={{display:"flex", gap:12, alignItems:"center"}}>
                <img src={`/img/${it.image || "filtre1.jpg"}`} alt={it.nom} style={{width:90, borderRadius:8}} />
                <div>
                  <h4>{it.nom}</h4>
                  <p>{(it.prix ?? it.price ?? 0).toFixed(2)} DT</p>
                </div>
              </div>
              <div style={{display:"flex", alignItems:"center", gap:8}}>
                <div style={{display: "flex", alignItems: "center", border: "1px solid #ddd", borderRadius: 4}}>
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      const currentQty = it.quantite || it.quantity || 1;
                      changeQty(it.id, currentQty - 1);
                    }}
                    style={{
                      background: "#f5f5f5",
                      border: "none",
                      padding: "5px 12px",
                      cursor: "pointer",
                      fontSize: "16px",
                      userSelect: 'none'
                    }}
                    disabled={(it.quantite || it.quantity || 1) <= 1}
                  >
                    −
                  </button>
                  <input 
                    type="number" 
                    min="1" 
                    value={it.quantite || it.quantity || 1}
                    onChange={(e) => {
                      const value = parseInt(e.target.value, 10);
                      changeQty(it.id, isNaN(value) ? 1 : value);
                    }}
                    onFocus={(e) => e.target.select()}
                    style={{
                      width: 50, 
                      textAlign: "center",
                      border: "none",
                      borderLeft: "1px solid #ddd",
                      borderRight: "1px solid #ddd",
                      padding: "5px 0",
                      WebkitAppearance: "none",
                      MozAppearance: "textfield",
                      margin: 0
                    }}
                    onKeyDown={(e) => {
                      // Empêcher l'utilisateur de taper des valeurs négatives ou des lettres
                      if (['-', 'e', 'E', '+', '.'].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                  />
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      const currentQty = it.quantite || it.quantity || 1;
                      changeQty(it.id, currentQty + 1);
                    }}
                    style={{
                      background: "#f5f5f5",
                      border: "none",
                      padding: "5px 12px",
                      cursor: "pointer",
                      fontSize: "16px",
                      userSelect: 'none'
                    }}
                  >
                    +
                  </button>
                </div>
                <button 
                  onClick={() => remove(it.id)} 
                  className="btn"
                  style={{ marginLeft: "10px" }}
                >
                  Supprimer
                </button>
              </div>
            </div>
          ))}
          <div className="panier-total card">
            <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
              <strong>Total : {(total).toFixed(2)} DT</strong>
              <button className="btn-primary" onClick={() => nav("/commande/adresse")}>Commander</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}