const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const { auth } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// POST /api/payments/create-payment-intent - Crear intención de pago con Stripe
router.post('/create-payment-intent', [
  auth,
  body('orderId').isMongoId().withMessage('ID de orden inválido')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { orderId } = req.body;

    // Buscar la orden
    const order = await Order.findById(orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }

    // Verificar que el usuario puede pagar esta orden
    if (order.user.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Acceso denegado'
      });
    }

    // Verificar que la orden está en estado válido para pago
    if (order.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Esta orden no puede ser pagada'
      });
    }

    // Crear Payment Intent con Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(order.pricing.total * 100), // Stripe usa centavos
      currency: 'eur',
      metadata: {
        orderId: order._id.toString(),
        userId: req.user.userId
      },
      automatic_payment_methods: {
        enabled: true,
      },
    });

    // Actualizar orden con información de pago
    order.paymentInfo.transactionId = paymentIntent.id;
    await order.save();

    res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id
      }
    });

  } catch (error) {
    console.error('Error creando payment intent:', error);
    res.status(500).json({
      success: false,
      message: 'Error procesando el pago'
    });
  }
});

// POST /api/payments/confirm-payment - Confirmar pago exitoso
router.post('/confirm-payment', [
  auth,
  body('paymentIntentId').notEmpty().withMessage('Payment Intent ID requerido'),
  body('orderId').isMongoId().withMessage('ID de orden inválido')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { paymentIntentId, orderId } = req.body;

    // Verificar el Payment Intent con Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    
    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        message: 'El pago no se completó exitosamente'
      });
    }

    // Buscar y actualizar la orden
    const order = await Order.findById(orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }

    // Verificar que el usuario puede confirmar esta orden
    if (order.user.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Acceso denegado'
      });
    }

    // Actualizar estado del pago y la orden
    order.paymentInfo.status = 'completed';
    order.paymentInfo.paidAt = new Date();
    order.status = 'confirmed';
    
    await order.save();

    // Poblar información completa de la orden
    await order.populate('items.product', 'name images');

    res.json({
      success: true,
      data: order,
      message: 'Pago confirmado exitosamente'
    });

  } catch (error) {
    console.error('Error confirmando pago:', error);
    res.status(500).json({
      success: false,
      message: 'Error confirmando el pago'
    });
  }
});

// POST /api/payments/webhook - Webhook de Stripe para eventos de pago
router.post('/webhook', express.raw({type: 'application/json'}), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Error verificando webhook:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Manejar el evento
  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object;
        
        // Buscar la orden asociada
        const order = await Order.findOne({
          'paymentInfo.transactionId': paymentIntent.id
        });

        if (order) {
          order.paymentInfo.status = 'completed';
          order.paymentInfo.paidAt = new Date();
          order.status = 'confirmed';
          await order.save();
          
          console.log(`✅ Pago confirmado para orden ${order.orderNumber}`);
        }
        break;

      case 'payment_intent.payment_failed':
        const failedPayment = event.data.object;
        
        const failedOrder = await Order.findOne({
          'paymentInfo.transactionId': failedPayment.id
        });

        if (failedOrder) {
          failedOrder.paymentInfo.status = 'failed';
          await failedOrder.save();
          
          console.log(`❌ Pago fallido para orden ${failedOrder.orderNumber}`);
        }
        break;

      default:
        console.log(`Evento no manejado: ${event.type}`);
    }

    res.json({received: true});
  } catch (error) {
    console.error('Error procesando webhook:', error);
    res.status(500).json({
      success: false,
      message: 'Error procesando webhook'
    });
  }
});

// GET /api/payments/order/:orderId - Obtener información de pago de una orden
router.get('/order/:orderId', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }

    // Verificar acceso
    if (order.user.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Acceso denegado'
      });
    }

    res.json({
      success: true,
      data: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        total: order.pricing.total,
        paymentStatus: order.paymentInfo.status,
        paymentMethod: order.paymentInfo.method,
        paidAt: order.paymentInfo.paidAt,
        transactionId: order.paymentInfo.transactionId
      }
    });

  } catch (error) {
    console.error('Error obteniendo información de pago:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

module.exports = router;
