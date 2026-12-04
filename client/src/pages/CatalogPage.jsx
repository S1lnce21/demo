import { useState, useEffect } from "react";
import ProductCard from "../components/ProductCard.jsx";
import { getProducts, getCategories } from "../services/api.js";

export default function CatalogPage({ user, onSelectProduct }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sort, setSort] = useState("");

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (err) {
        console.error("Ошибка загрузки категорий:", err);
      }
    }
    loadCategories();
  }, []);

  useEffect(() => {
  async function loadProducts() {
    setLoading(true);
    setError("");
    try {
      const data = await getProducts({ search, categoryId, sort });
      setProducts(data);
    } catch (err) {
      console.error("Ошибка загрузки товаров:", err);
      setError("Не удалось загрузить товары.");
    } finally {
      setLoading(false);
    }
  }
  loadProducts();
  }, [search, categoryId, sort]);

  return (
    <div>
      <div className="page-bar">
        <h1>Каталог обуви</h1>
      </div>

      {user && (
        <div className="filters-bar">
          <input
            className="input"
            placeholder="Поиск..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="select"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Все категории</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select
            className="select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="">Без сортировки</option>
            <option value="price_asc">Цена: по возрастанию</option>
            <option value="price_desc">Цена: по убыванию</option>
          </select>
        </div>
      )}

      {loading && <p>Загрузка...</p>}
      
      {error && (
        <div style={{ textAlign: "center", margin: "20px 0" }}>
          <p style={{ color: "red" }}>{error}</p>
          <button className="btn" onClick={() => window.location.reload()}>
            Повторить
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="catalog-list">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} onSelect={onSelectProduct} />
          ))}
          {products.length === 0 && <p>Товары не найдены.</p>}
        </div>
      )}
    </div>
  );
}