const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Order, Product, User, sequelize } = require('../models');

router.get('/', async (req, res) => {
  try {
    const user = req.currentUser;
    let whereClause = {};
    if (user.role === 'client') whereClause.userId = user.id;

    const orders = await Order.findAll({
      where: whereClause,
      include: [{ model: User, attributes: ['id', 'fullName', 'login'] }, { model: Product }],
      order: [['createdAt', 'DESC']],
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { productId, quantity } = req.body;
    const user = req.currentUser;

    if (!productId || quantity === undefined || quantity < 1) {
      await t.rollback();
      return res.status(400).json({ error: 'Неверные данные' });
    }

    const product = await Product.findByPk(productId, { transaction: t });
    if (!product || product.stock < quantity) {
      await t.rollback();
      return res.status(400).json({ error: 'Недостаточно товара' });
    }

    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    const orderExists = await Order.findOne({
      where: { productId: product.id, status: { [Op.ne]: 'cancelled' }, createdAt: { [Op.gte]: lastMonth } },
      transaction: t,
    });

    const discountPercent = orderExists ? 0 : 25;
    const finalPrice = product.price * (1 - discountPercent / 100);
    const totalPrice = finalPrice * quantity;

    const newOrder = await Order.create(
      { userId: user.id, productId: product.id, quantity, totalPrice, status: 'new' },
      { transaction: t }
    );

    product.stock = product.stock - quantity;
    await product.save({ transaction: t });

    await t.commit();
    res.status(201).json(newOrder);
  } catch (error) {
    await t.rollback();
    res.status(500).json({ error: error.message });
  }
});

router.patch('/:id', async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const order = await Order.findByPk(req.params.id, { transaction: t });
    if (!order) {
      await t.rollback();
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    const { status } = req.body;
    if (status === 'cancelled' && order.status !== 'cancelled') {
      const product = await Product.findByPk(order.productId, { transaction: t });
      product.stock = product.stock + order.quantity;
      await product.save({ transaction: t });
    }

    order.status = status;
    await order.save({ transaction: t });

    await t.commit();
    res.json(order);
  } catch (error) {
    await t.rollback();
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    if (req.currentUser.role !== 'admin') {
      return res.status(403).json({ error: 'Только администратор' });
    }
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ error: 'Заказ не найден' });
    await order.destroy();
    res.json({ message: 'Удалено' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;