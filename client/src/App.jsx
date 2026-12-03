import { useState } from "react";
import Header from "./components/Header.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import CatalogPage from "./pages/CatalogPage.jsx";

export default function App() {
  const [screen, setScreen] = useState("catalog");
  
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("shop_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem("shop_user", JSON.stringify(userData));
    setScreen("catalog");
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("shop_user");
    setScreen("catalog");
  };

  return (
    <div>
      <Header 
        user={user} 
        companyName="ООО «СтепМаркет»" 
        onNavigate={setScreen} 
        onLogout={handleLogout} 
      />

      <main className="container">
        {screen === "login" && (
          <LoginPage 
            onLogin={handleLogin} 
            onBack={() => setScreen("catalog")} 
          />
        )}

        {screen === "catalog" && (
          <CatalogPage 
            user={user} 
            onSelectProduct={(id) => console.log("Выбран товар:", id)} 
          />
        )}
      </main>
    </div>
  );
}