import { useState, useEffect } from "react";
import { getProductById, createOrder } from "../services/api.js";

export default function ProductDetailPage({ productId, user, onBack }) {
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState("1");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      try {
        const data = await getProductById(productId);
        setProduct(data);
      } catch (err) {
        console.error("Ошибка загрузки товаров:", err);
        setError("Товар не найден");
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [productId]);

  const handleQuantityChange = (e) => {
    const val = e.target.value;
    if (val === "") {
      setQuantity("");
      setError("");
      return;
    }
    const num = Number(val);
    if (num > product.stock) {
      setError(`Доступно не более ${product.stock} шт.`);
      setQuantity(String(product.stock));
      return;
    }
    setError("");
    setQuantity(val);
  };

  const handleOrder = async () => {
    const qty = Number(quantity);
    if (qty < 1) {
      setError("Количество должно быть больше 0");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await createOrder(productId, qty, user.id);
      setSuccess("Заказ успешно оформлен!");
      setProduct((prev) => ({ ...prev, stock: prev.stock - qty }));
      setQuantity("1");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p>Загрузка...</p>;
  if (!product) return <p>Товар не найден</p>;

  const imageSrc = product.image ? product.image : "/images/picture.png";
  const categoryName = product.Category ? product.Category.name : "Без категории";
  
  // Считаем итоговую стоимость на лету
  const currentQty = Number(quantity) || 0;
  const totalCost = currentQty * product.finalPrice;

  return (
    <div className="panel">
      <div className="page-bar">
        <h1>Карточка товара</h1>
        <button className="btn" onClick={onBack}>← Назад</button>
      </div>

      <div className="detail-grid">
        <div>
          <img
            className="detail-image"
            src={imageSrc}
            alt={product.name}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "/images/picture.png";
            }}
          />
        </div>

        <div>
          <h2>{product.name}</h2>
          <p><strong>Категория:</strong> {categoryName}</p>
          <p><strong>Описание:</strong> {product.description}</p>
          
          <div style={{ margin: "15px 0" }}>
            {product.discountPercent > 0 && (
              <span style={{ textDecoration: "line-through", marginRight: "10px", color: "#666" }}>
                {product.price} ₽
              </span>
            )}
            <span style={{ fontSize: "24px", fontWeight: "bold" }}>
              {product.finalPrice} ₽
            </span>
          </div>

          <p><strong>Остаток на складе:</strong> {product.stock} шт.</p>

          <div style={{ margin: "20px 0" }}>
            <label><strong>Количество: </strong></label>
            <input
              type="number"
              className="input"
              style={{ width: "100px" }}
              value={quantity}
              onChange={handleQuantityChange}
              min="1"
              max={product.stock}
              disabled={submitting || product.stock === 0}
            />
          </div>

          {currentQty > 0 && (
            <p style={{ fontSize: "18px", marginTop: "10px" }}>
              Итого: <strong>{totalCost} ₽</strong>
            </p>
          )}

          {error && <p style={{ color: "red" }}>{error}</p>}
          {success && <p style={{ color: "green" }}>{success}</p>}

          <button
            className="btn btn-primary"
            onClick={handleOrder}
            disabled={submitting || !user || product.stock === 0}
            style={{ marginTop: "10px" }}
          >
            {product.stock === 0 ? "Нет в наличии" : submitting ? "Оформление..." : user ? "Оформить заказ" : "Войдите для заказа"}
          </button>
        </div>
      </div>
    </div>
  );
}