const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { auth, adminAuth } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// POST /api/orders - Crear nueva orden
router.post('/', [
  auth,
  body('items').isArray({ min: 1 }).withMessage('Items requeridos'),
  body('items.*.product').isMongoId().withMessage('ID de producto inválido'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Cantidad debe ser al menos 1'),
  body('shippingAddress.name').trim().notEmpty().withMessage('Nombre requerido'),
  body('shippingAddress.street').trim().notEmpty().withMessage('Dirección requerida'),
  body('shippingAddress.city').trim().notEmpty().withMessage('Ciudad requerida'),
  body('shippingAddress.state').trim().notEmpty().withMessage('Estado/Provincia requerida'),
  body('shippingAddress.zipCode').trim().notEmpty().withMessage('Código postal requerido')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { items, shippingAddress, paymentMethod = 'stripe' } = req.body;

    // Verificar productos y calcular totales
    const productIds = items.map(item => item.product);
    const products = await Product.find({
      _id: { $in: productIds },
      isActive: true
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({
        success: false,
        message: 'Algunos productos no están disponibles'
      });
    }

    // Verificar stock y preparar items con información completa
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = products.find(p => p._id.toString() === item.product);
      
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Stock insuficiente para ${product.name}. Disponible: ${product.stock}`
        });
      }

      const itemPrice = product.finalPrice;
      const itemTotal = itemPrice * item.quantity;
      
      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: itemPrice,
        name: product.name,
        image: product.images[0]?.url || ''
      });

      subtotal += itemTotal;
    }

    // Calcular costos adicionales
    const shipping = subtotal > 50 ? 0 : 5.99; // Envío gratis sobre 50€
    const taxRate = 0.21; // IVA 21%
    const tax = subtotal * taxRate;
    const total = subtotal + shipping + tax;

    // Crear orden
    const order = new Order({
      user: req.user.userId,
      items: orderItems,
      shippingAddress,
      paymentInfo: {
        method: paymentMethod,
        status: 'pending'
      },
      pricing: {
        subtotal: parseFloat(subtotal.toFixed(2)),
        shipping: parseFloat(shipping.toFixed(2)),
        tax: parseFloat(tax.toFixed(2)),
        total: parseFloat(total.toFixed(2))
      }
    });

    await order.save();

    // Reducir stock de productos
    for (const item of items) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: -item.quantity } }
      );
    }

    // Poblar información completa de la orden
    await order.populate('user', 'name email');
    await order.populate('items.product', 'name images');

    res.status(201).json({
      success: true,
      data: order,
      message: 'Orden creada exitosamente'
    });

  } catch (error) {
    console.error('Error creando orden:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/orders - Obtener órdenes del usuario
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    const filters = { user: req.user.userId };
    if (status) {
      filters.status = status;
    }

    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find(filters)
        .populate('items.product', 'name images')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Order.countDocuments(filters)
    ]);

    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Error obteniendo órdenes:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/orders/:id - Obtener orden específica
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('items.product', 'name images');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }

    // Verificar que el usuario puede acceder a esta orden
    if (order.user._id.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Acceso denegado'
      });
    }

    res.json({
      success: true,
      data: order
    });

  } catch (error) {
    console.error('Error obteniendo orden:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de orden inválido'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// PUT /api/orders/:id/cancel - Cancelar orden
router.put('/:id/cancel', [
  auth,
  body('reason').optional().trim().isLength({ max: 500 })
], async (req, res) => {
  try {
    const { reason } = req.body;
    
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }

    // Verificar que el usuario puede cancelar esta orden
    if (order.user.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Acceso denegado'
      });
    }

    // Solo se pueden cancelar órdenes pendientes o confirmadas
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'No se puede cancelar esta orden en su estado actual'
      });
    }

    // Restaurar stock de productos
    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: item.quantity } }
      );
    }

    order.status = 'cancelled';
    order.cancelReason = reason;
    await order.save();

    res.json({
      success: true,
      data: order,
      message: 'Orden cancelada exitosamente'
    });

  } catch (error) {
    console.error('Error cancelando orden:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// RUTAS DE ADMINISTRADOR

// GET /api/orders/admin/all - Obtener todas las órdenes (admin)
router.get('/admin/all', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    
    let filters = {};
    if (status) {
      filters.status = status;
    }
    
    if (search) {
      filters.$or = [
        { orderNumber: new RegExp(search, 'i') },
        { 'shippingAddress.name': new RegExp(search, 'i') }
      ];
    }

    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find(filters)
        .populate('user', 'name email')
        .populate('items.product', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Order.countDocuments(filters)
    ]);

    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Error obteniendo órdenes admin:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// PUT /api/orders/:id/status - Actualizar estado de orden (admin)
router.put('/:id/status', [
  adminAuth,
  body('status').isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded']),
  body('trackingNumber').optional().trim(),
  body('carrier').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { status, trackingNumber, carrier } = req.body;
    
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }

    order.status = status;
    
    if (status === 'shipped' && trackingNumber) {
      order.tracking.trackingNumber = trackingNumber;
      order.tracking.carrier = carrier;
      order.tracking.shippedAt = new Date();
    }
    
    if (status === 'delivered') {
      order.tracking.deliveredAt = new Date();
    }

    await order.save();

    res.json({
      success: true,
      data: order,
      message: 'Estado de orden actualizado exitosamente'
    });

  } catch (error) {
    console.error('Error actualizando estado de orden:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

module.exports = router;
