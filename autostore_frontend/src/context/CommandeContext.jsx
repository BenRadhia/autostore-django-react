import React, { createContext, useState } from "react";

export const CommandeContext = createContext();

export const CommandeProvider = ({ children }) => {
  const [adresse, setAdresse] = useState(null);
  const [panier, setPanier] = useState([]);

  return (
    <CommandeContext.Provider value={{ adresse, setAdresse, panier, setPanier }}>
      {children}
    </CommandeContext.Provider>
  );
};
