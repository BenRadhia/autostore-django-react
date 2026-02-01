import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

import { AuthProvider } from "./context/AuthContext.jsx";
import { CommandeProvider } from "./context/CommandeContext.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <CommandeProvider>
        <App />
      </CommandeProvider>
    </AuthProvider>
  </React.StrictMode>
);
