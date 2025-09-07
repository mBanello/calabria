# 🕯️ VelasArt - Tienda Online de Velas Artesanales

Una tienda online moderna y elegante para vender velas artesanales, construida con tecnologías web de última generación.

## ✨ Características

### 🛍️ Funcionalidades de E-commerce
- **Catálogo completo** de productos con filtros avanzados
- **Carrito de compras** interactivo con localStorage
- **Sistema de pagos** integrado con Stripe
- **Gestión de pedidos** completa
- **Panel de administración** para gestionar productos y órdenes

### 🎨 Experiencia de Usuario
- **Diseño responsive** optimizado para móviles y desktop
- **Animaciones fluidas** con Framer Motion
- **Interfaz moderna** con Tailwind CSS
- **Carga rápida** y optimizada
- **SEO-friendly** con Next.js

### 🔐 Autenticación y Seguridad
- **Sistema de usuarios** completo (registro/login)
- **Autenticación JWT** segura
- **Roles de usuario** (cliente/administrador)
- **Middleware de seguridad** integrado

### 📊 Panel de Administración
- **Gestión de productos** (crear, editar, eliminar)
- **Gestión de pedidos** y estados
- **Dashboard con estadísticas**
- **Control de inventario**

## 🚀 Stack Tecnológico

### Backend
- **Node.js** + **Express.js** - Servidor y API REST
- **MongoDB** + **Mongoose** - Base de datos
- **JWT** - Autenticación
- **Stripe** - Procesamiento de pagos
- **bcryptjs** - Hashing de contraseñas
- **Helmet** - Seguridad HTTP

### Frontend
- **Next.js** + **React 18** - Framework frontend
- **Tailwind CSS** - Estilos
- **Framer Motion** - Animaciones
- **React Context** - Gestión de estado
- **Axios** - Cliente HTTP
- **React Hot Toast** - Notificaciones

## 📁 Estructura del Proyecto

```
Web velas/
├── backend/                 # Servidor Node.js
│   ├── models/             # Modelos de base de datos
│   │   ├── Product.js      # Modelo de productos
│   │   ├── User.js         # Modelo de usuarios
│   │   └── Order.js        # Modelo de pedidos
│   ├── routes/             # Rutas de la API
│   │   ├── auth.js         # Autenticación
│   │   ├── products.js     # Productos
│   │   ├── orders.js       # Pedidos
│   │   └── payments.js     # Pagos
│   ├── middleware/         # Middleware personalizado
│   │   └── auth.js         # Middleware de autenticación
│   ├── package.json        # Dependencias del backend
│   └── server.js           # Punto de entrada del servidor
│
├── frontend/               # Aplicación Next.js
│   ├── pages/              # Páginas de la aplicación
│   │   ├── _app.js         # Configuración global
│   │   └── index.js        # Página de inicio
│   ├── components/         # Componentes reutilizables
│   │   ├── Layout/         # Componentes de layout
│   │   ├── Home/           # Componentes del home
│   │   └── Product/        # Componentes de productos
│   ├── context/            # Context providers
│   │   ├── AuthContext.js  # Contexto de autenticación
│   │   └── CartContext.js  # Contexto del carrito
│   ├── utils/              # Utilidades
│   │   └── api.js          # Cliente API
│   ├── styles/             # Estilos
│   │   └── globals.css     # Estilos globales
│   └── package.json        # Dependencias del frontend
│
└── README.md               # Este archivo
```

## ⚙️ Instalación y Configuración

### Requisitos Previos
- **Node.js** (versión 16 o superior)
- **MongoDB** (local o MongoDB Atlas)
- **Cuenta de Stripe** (para pagos)

### 1. Clonar el Repositorio
```bash
git clone <url-del-repositorio>
cd "Web velas"
```

### 2. Configurar el Backend

```bash
# Navegar al directorio del backend
cd backend

# Instalar dependencias
npm install

# Crear archivo de configuración
cp .env.example .env
```

Editar el archivo `.env` con tus configuraciones:
```env
# Configuración de la base de datos
MONGODB_URI=mongodb://localhost:27017/velas_shop

# Configuración JWT
JWT_SECRET=tu_jwt_secret_super_seguro_aqui

# Configuración del servidor
PORT=5000
NODE_ENV=development

# Configuración de Stripe
STRIPE_SECRET_KEY=sk_test_tu_stripe_secret_key_aqui
STRIPE_PUBLISHABLE_KEY=pk_test_tu_stripe_publishable_key_aqui
STRIPE_WEBHOOK_SECRET=whsec_tu_webhook_secret_aqui

# URLs del frontend
FRONTEND_URL=http://localhost:3000
```

### 3. Configurar el Frontend

```bash
# Navegar al directorio del frontend
cd ../frontend

# Instalar dependencias
npm install

# Crear archivo de configuración
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local
echo "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_tu_stripe_publishable_key_aqui" >> .env.local
```

### 4. Configurar la Base de Datos

Asegúrate de que MongoDB esté ejecutándose:

```bash
# Si usas MongoDB local
mongod

# O si usas MongoDB Atlas, actualiza MONGODB_URI en .env
```

## 🏃‍♂️ Ejecución

### Modo Desarrollo

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Acceso a la Aplicación
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **API Docs:** http://localhost:5000 (endpoint de prueba)

## 📝 Uso de la API

### Endpoints Principales

#### Autenticación
```http
POST /api/auth/register    # Registro de usuario
POST /api/auth/login       # Inicio de sesión
GET  /api/auth/profile     # Obtener perfil
PUT  /api/auth/profile     # Actualizar perfil
```

#### Productos
```http
GET    /api/products       # Listar productos
GET    /api/products/:id   # Obtener producto específico
POST   /api/products       # Crear producto (admin)
PUT    /api/products/:id   # Actualizar producto (admin)
DELETE /api/products/:id   # Eliminar producto (admin)
```

#### Pedidos
```http
POST /api/orders           # Crear pedido
GET  /api/orders           # Obtener mis pedidos
GET  /api/orders/:id       # Obtener pedido específico
PUT  /api/orders/:id/cancel # Cancelar pedido
```

#### Pagos
```http
POST /api/payments/create-payment-intent  # Crear intención de pago
POST /api/payments/confirm-payment        # Confirmar pago
```

### Ejemplos de Uso

#### Crear un Producto (Admin)
```javascript
const newProduct = {
  name: "Vela de Lavanda Artesanal",
  description: "Vela hecha a mano con cera de soja y aceite esencial de lavanda",
  price: 24.99,
  category: "aromáticas",
  fragrance: "lavanda",
  size: "mediana",
  burnTime: 40,
  stock: 25,
  images: [
    {
      url: "https://ejemplo.com/imagen.jpg",
      alt: "Vela de Lavanda"
    }
  ]
};

const response = await fetch('/api/products', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify(newProduct)
});
```

## 🛠️ Comandos Útiles

### Backend
```bash
npm start          # Ejecutar en producción
npm run dev        # Ejecutar en desarrollo
npm test           # Ejecutar tests
```

### Frontend
```bash
npm run dev        # Ejecutar en desarrollo
npm run build      # Construir para producción
npm run start      # Ejecutar versión de producción
npm run lint       # Verificar código
```

## 🎨 Personalización

### Colores del Tema
El tema principal usa tonos ámbar. Para cambiar los colores, edita `tailwind.config.js`:

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fffbeb',
          500: '#d97706',
          600: '#b45309',
          // ... más tonos
        }
      }
    }
  }
}
```

### Agregar Nuevas Categorías
Edita el modelo `Product.js` en el backend:

```javascript
category: {
  type: String,
  required: [true, 'La categoría es requerida'],
  enum: ['aromáticas', 'decorativas', 'relajantes', 'festivas', 'personalizadas', 'nueva-categoria']
}
```

## 🔐 Configuración de Stripe

1. **Crear cuenta en Stripe:** https://stripe.com
2. **Obtener claves API:** Dashboard > Developers > API keys
3. **Configurar webhook:** Dashboard > Developers > Webhooks
   - URL: `https://tu-dominio.com/api/payments/webhook`
   - Eventos: `payment_intent.succeeded`, `payment_intent.payment_failed`

## 📦 Despliegue

### Preparación para Producción

1. **Configurar variables de entorno de producción**
2. **Construir el frontend:**
   ```bash
   cd frontend
   npm run build
   ```
3. **Configurar base de datos de producción**
4. **Configurar Stripe en modo live**

### Opciones de Despliegue

- **Vercel** (recomendado para frontend)
- **Heroku** (fullstack)
- **DigitalOcean** (VPS)
- **AWS** (EC2 + RDS)

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📋 Roadmap

- [ ] Sistema de reviews y calificaciones
- [ ] Wishlist/Lista de deseos
- [ ] Sistema de cupones y descuentos
- [ ] Chat en vivo
- [ ] Integración con redes sociales
- [ ] App móvil con React Native
- [ ] Sistema de afiliados
- [ ] Blog integrado

## 🐛 Solución de Problemas

### Error de Conexión a MongoDB
```bash
# Verificar que MongoDB esté ejecutándose
brew services start mongodb-community@6.0  # macOS
sudo systemctl start mongod                 # Linux
net start MongoDB                          # Windows
```

### Error de CORS
Asegúrate de que `FRONTEND_URL` esté configurado correctamente en las variables de entorno del backend.

### Error de Stripe
Verifica que las claves de Stripe sean correctas y coincidan con el modo (test/live).

## 📞 Soporte

- **Email:** soporte@velasart.com
- **Documentación:** [Wiki del proyecto]
- **Issues:** [GitHub Issues]

## 📄 Licencia

Este proyecto está licenciado bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

---

Hecho con ❤️ para amantes de las velas artesanales
