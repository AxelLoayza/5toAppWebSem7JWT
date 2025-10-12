import express from 'express';
import dotenv from 'dotenv';
import cors from "cors";
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import cookieParser from 'cookie-parser';
import expressLayouts from 'express-ejs-layouts';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/users.routes.js';
import viewRoutes from './routes/view.routes.js';
import seedRoles from './utils/seedRoles.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// 🔧 Configuración de vistas (EJS + Layouts)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layouts/main');

// 🔒 Middlewares
app.use(cors({
  origin: 'http://localhost:3000', // Cambia si usas otro dominio
  credentials: true
}));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

// 🔗 Rutas API
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// 🔗 Rutas de vistas
app.use('/', viewRoutes);

// 🧭 Health check
app.get('/health', (req, res) => res.status(200).json({ ok: true }));

// 🚫 Página 404
app.use((req, res) => {
  res.status(404).render('errors/404', { title: 'No Encontrado' });
});

// ⚠️ Manejo global de errores
app.use((err, req, res, next) => {
  console.error(err);

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(err.status || 500).json({
      message: err.message || 'Error interno del servidor'
    });
  }

  res.status(err.status || 500).render('errors/500', {
    title: 'Error Interno',
    message: err.message || 'Ha ocurrido un error inesperado'
  });
});

// 🚀 Conexión a MongoDB
const PORT = process.env.PORT || 3000;
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  autoIndex: true
})
  .then(async () => {
    console.log('Mongo connected');
    await seedRoles();
    app.listen(PORT, () => console.log(`Servidor corriendo en el puerto ${PORT}`));
  })
  .catch(err => {
    console.error('Error al conectar con Mongo:', err);
    process.exit(1);
  });
