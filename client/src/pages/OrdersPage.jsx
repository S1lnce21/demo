import { useState, useEffect } from "react";
import { getOrders, updateOrderStatus, deleteOrder } from "../services/api.js";

export default function OrdersPage({ user, onBack }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const data = await getOrders(user.id);
        setOrders(data);
      } catch (err) {
        setError("Не удалось загрузить заказы");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user.id]);

  const refreshOrders = async () => {
    try {
      const data = await getOrders(user.id);
      setOrders(data);
    } catch (err) {
        console.error("Ошибка загрузки товаров:", err);
      alert("Ошибка обновления списка");
    }
  };

  const handleCancel = async (orderId) => {
    if (!window.confirm("Отменить заказ? Остаток вернется на склад.")) return;
    try {
      await updateOrderStatus(orderId, "cancelled", user.id);
      refreshOrders();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleComplete = async (orderId) => {
    try {
      await updateOrderStatus(orderId, "completed", user.id);
      refreshOrders();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (orderId) => {
    if (!window.confirm("Удалить заказ навсегда?")) return;
    try {
      await deleteOrder(orderId, user.id);
      refreshOrders();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <p>Загрузка...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  const isManagerOrAdmin = user.role === "manager" || user.role === "admin";
  const isAdmin = user.role === "admin";

  return (
    <div className="panel">
      <div className="page-bar">
        <h1>Управление заказами</h1>
        <button className="btn" onClick={onBack}>← Назад</button>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>№</th>
            <th>Дата</th>
            <th>Клиент</th>
            <th>Товар</th>
            <th>Кол-во</th>
            <th>Сумма</th>
            <th>Статус</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const productName = order.Product ? order.Product.name : "Товар удален";
            const clientName = order.User ? order.User.fullName : "Клиент";
            
            let statusText = "Новый";
            if (order.status === "completed") statusText = "Выполнен";
            if (order.status === "cancelled") statusText = "Отменен";

            return (
              <tr key={order.id}>
                <td>{order.id}</td>
                <td>{new Date(order.createdAt).toLocaleDateString("ru-RU")}</td>
                <td>{clientName}</td>
                <td>{productName}</td>
                <td>{order.quantity}</td>
                <td>{order.totalPrice} ₽</td>
                <td>{statusText}</td>
                <td>
                  {order.status === "new" && (
                    <>
                      <button className="btn btn-danger" onClick={() => handleCancel(order.id)} style={{ marginRight: "5px" }}>
                        Отменить
                      </button>
                      {isManagerOrAdmin && (
                        <button className="btn" onClick={() => handleComplete(order.id)}>
                          Выполнить
                        </button>
                      )}
                    </>
                  )}
                  {isAdmin && (
                    <button className="btn btn-danger" onClick={() => handleDelete(order.id)} style={{ marginLeft: "5px" }}>
                      Удалить
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
          {orders.length === 0 && (
            <tr>
              <td colSpan="8" style={{ textAlign: "center" }}>Заказов нет</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}