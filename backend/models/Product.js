const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'El nombre del producto es requerido'],
    trim: true,
    maxlength: [100, 'El nombre no puede exceder 100 caracteres']
  },
  description: {
    type: String,
    required: [true, 'La descripción es requerida'],
    maxlength: [2000, 'La descripción no puede exceder 2000 caracteres']
  },
  price: {
    type: Number,
    required: [true, 'El precio es requerido'],
    min: [0, 'El precio no puede ser negativo']
  },
  images: [{
    url: String,
    alt: String
  }],
  category: {
    type: String,
    required: [true, 'La categoría es requerida'],
    enum: ['aromáticas', 'decorativas', 'relajantes', 'festivas', 'personalizadas']
  },
  fragrance: {
    type: String,
    enum: ['vainilla', 'lavanda', 'rosa', 'citrico', 'canela', 'eucalipto', 'sin-aroma', 'otros']
  },
  size: {
    type: String,
    enum: ['pequeña', 'mediana', 'grande', 'extra-grande']
  },
  burnTime: {
    type: Number, // en horas
    min: [1, 'El tiempo de quemado debe ser al menos 1 hora']
  },
  stock: {
    type: Number,
    required: [true, 'El stock es requerido'],
    min: [0, 'El stock no puede ser negativo'],
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  weight: {
    type: Number, // en gramos
    min: [1, 'El peso debe ser al menos 1 gramo']
  },
  ingredients: [String],
  featured: {
    type: Boolean,
    default: false
  },
  discountPrice: {
    type: Number,
    min: [0, 'El precio con descuento no puede ser negativo']
  },
  ratings: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true
});

// Índices para búsquedas eficientes
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ featured: 1, isActive: 1 });
productSchema.index({ price: 1 });

// Virtual para precio final (con descuento si aplica)
productSchema.virtual('finalPrice').get(function() {
  return this.discountPrice && this.discountPrice < this.price ? this.discountPrice : this.price;
});

// Incluir virtuals en JSON
productSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
