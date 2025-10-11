
import express from 'express';
import authenticate from '../middlewares/authenticate.js';
import authorize from '../middlewares/authorize.js';

const router = express.Router();

// Página principal -> redirige a login
router.get('/', (req, res) => res.redirect('/signIn'));

// Formulario de login
router.get('/signIn', (req, res) => {
  res.render('auth/signIn', { title: 'Iniciar Sesión' });
});

// Formulario de registro
router.get('/signUp', (req, res) => {
  res.render('auth/signUp', { title: 'Registro' });
});

// Perfil del usuario logueado
router.get('/profile', authenticate, authorize(['user','admin']), (req, res) => {
  res.render('users/profile', { title: 'Mi perfil', user: req.user });
});

// Dashboard de usuario
router.get('/dashboard/user', authenticate, authorize(['user','admin']), (req, res) => {
  res.render('users/dashboardUser', { title: 'Dashboard Usuario', user: req.user });
});

// Dashboard de administrador
router.get('/dashboard/admin', authenticate, authorize(['admin']), async (req, res) => {
  // aquí debes traer la lista de usuarios desde UserService
  const users = await (await import('../services/UserService.js')).default.getAll();
  res.render('users/dashboardAdmin', { title: 'Dashboard Admin', users });
});

// Errores
router.get('/403', (req, res) => res.status(403).render('errors/403', { title: 'Acceso Denegado' }));
router.get('/404', (req, res) => res.status(404).render('errors/404', { title: 'No Encontrado' }));

export default router;
