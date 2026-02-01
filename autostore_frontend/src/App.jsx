import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.jsx";

// pages
// Page d'accueil rangée directement sous /src/Accueil
import Home from "./Accueil/Index.jsx";
import ListProduits from "./page/Produit/List.jsx";
import ProduitDetail from "./page/Produit/Detail.jsx";
import Huile from "./page/Pieces/HuileMoteur.jsx";
import Filtres from "./page/Pieces/Filtres.jsx";
import Freinage from "./page/Pieces/Freinage.jsx";
import Recherche from "./page/Recherche/Index.jsx";
import Panier from "./page/Panier/index.jsx";
import Login from "./page/Compte/Login.jsx";
import Register from "./page/Compte/Register.jsx";
import Profil from "./page/Compte/Profil.jsx";
import Adresse from "./page/Commande/Adresse.jsx";
import Paiement from "./page/Commande/Paiement.jsx";
import Confirmation from "./page/Commande/Confirmation.jsx";
import Contact from "./page/Contact/Contact.jsx";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="produits" element={<ListProduits />} />
          <Route path="produits/:id" element={<ProduitDetail />} />
          <Route path="pieces/huiles" element={<Huile />} />
          <Route path="pieces/filtres" element={<Filtres />} />
          <Route path="pieces/freinage" element={<Freinage />} />
          <Route path="recherche" element={<Recherche />} />
          <Route path="panier" element={<Panier />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="profil" element={<Profil />} />
          <Route path="mon-compte/commandes" element={<Profil initialTab="orders" />} />
          <Route path="aide" element={<Contact />} />
          <Route path="contact" element={<Contact />} />
          <Route path="commande/adresse" element={<Adresse />} />
          <Route path="commande/paiement" element={<Paiement />} />
          <Route path="commande/confirmation" element={<Confirmation />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;