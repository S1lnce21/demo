export default function ProductCard({ product, onSelect }) {
  const imageSrc = product.image ? product.image : "/images/picture.png";
  
  const isLowStock = product.stock <= 3;
  const cardClass = isLowStock ? "product-card low-stock" : "product-card";

  const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src = "/images/picture.png";
  };

  const stockLabel = product.stock > 5 ? "много" : "мало";

  return (
    <div className={cardClass} onClick={() => onSelect(product.id)}>
      <img
        className="product-thumb"
        src={imageSrc}
        alt={product.name}
        onError={handleImageError}
      />
      
      <div>
        <h3 className="product-title">
          {product.name}
        </h3>
        <div className="product-meta">
          <span>Категория: {product.Category ? product.Category.name : "Без категории"}</span>
          <span>Количество: {stockLabel} (всего {product.stock})</span>
          <span>Описание: {product.description}</span>
        </div>
      </div>
      
      <div className="product-price-col">
        {product.discountPercent > 0 && (
          <span className="price-old">{product.price} ₽</span>
        )}
        <span className="price-current">{product.finalPrice} ₽</span>
      </div>
    </div>
  );
}