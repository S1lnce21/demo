const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Product, Category, Order } = require('../models');

router.get('/', async (req, res) => {
  try {
    const { search, categoryId, sort } = req.query;
    let whereClause = {};

    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }
    if (categoryId) whereClause.categoryId = categoryId;

    let orderClause = [];
    if (sort === 'price_asc') orderClause = [['price', 'ASC']];
    if (sort === 'price_desc') orderClause = [['price', 'DESC']];

    const products = await Product.findAll({
      where: whereClause,
      include: [{ model: Category }],
      order: orderClause,
    });

    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    const result = [];
    for (const p of products) {
      const orderExists = await Order.findOne({
        where: {
          productId: p.id,
          status: { [Op.ne]: 'cancelled' },
          createdAt: { [Op.gte]: lastMonth },
        },
      });
      const discountPercent = orderExists ? 0 : 25;
      const finalPrice = p.price * (1 - discountPercent / 100);
      result.push({ ...p.toJSON(), discountPercent, finalPrice });
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, { include: [{ model: Category }] });
    if (!product) return res.status(404).json({ error: 'Товар не найден' });

    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    const orderExists = await Order.findOne({
      where: {
        productId: product.id,
        status: { [Op.ne]: 'cancelled' },
        createdAt: { [Op.gte]: lastMonth },
      },
    });

    const discountPercent = orderExists ? 0 : 25;
    const finalPrice = product.price * (1 - discountPercent / 100);

    res.json({
      ...product.toJSON(),
      discountPercent,
      finalPrice,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;