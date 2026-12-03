export default function Header({ user, companyName, onNavigate, onLogout }) {
  const canManageOrders = user && (user.role === "manager" || user.role === "admin");

  return (
    <header className="app-header">
      <div className="brand" onClick={() => onNavigate("catalog")}>
        <img src="/images/logo.png" alt="Логотип" onError={(e) => e.target.style.display = 'none'} />
        <div>
          <div className="brand-title">{companyName}</div>
          <div className="brand-subtitle">Система оформления заказов</div>
        </div>
      </div>

      <div className="header-actions">
        {canManageOrders && (
          <button className="btn" onClick={() => onNavigate("orders")}>
            Заказы
          </button>
        )}
        
        {user ? (
          <>
            <div className="user-badge">
              <div className="user-fio">{user.fullName}</div>
              <div className="user-role">{user.role === "client" ? "Клиент" : user.role === "manager" ? "Менеджер" : "Администратор"}</div>
            </div>
            <button className="btn" onClick={onLogout}>Выйти</button>
          </>
        ) : (
          <button className="btn btn-primary" onClick={() => onNavigate("login")}>
            Войти
          </button>
        )}
      </div>
    </header>
  );
}