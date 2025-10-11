import authService from '../services/AuthService.js';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';


class AuthController {
  async signUp(req, res, next) {
    try {
      const { name, lastName, phoneNumber, birthdate, address, email, password } = req.body;

      const user = await authService.signUp({
        name,
        lastName,
        phoneNumber,
        birthdate,
        address,
        email,
        password
      });

      // ✅ Redirige directamente al login tras el registro
      return res.redirect('/signIn');
    } catch (error) {
      console.error('❌ Error al registrar usuario:', error);
      res.status(400).render('auth/signUp', { 
        title: 'Registro',
        error: error.message 
      });
    }
  }


  async signUp(req, res) {
    try {
      const { name, lastName, phoneNumber, birthdate, address, email, password } = req.body;

      const user = await authService.signUp({
        name,
        lastName,
        phoneNumber,
        birthdate,
        address,
        email,
        password
      });

      console.log('✅ Usuario registrado correctamente:', user.email);

      // Redirige directamente al login tras el registro
      return res.redirect('/signIn');
    } catch (error) {
      console.error('❌ Error al registrar usuario:', error.message);
      return res.status(400).render('auth/signUp', { 
        title: 'Registro',
        error: error.message 
      });
    }
  }

  // 🔹 Inicio de sesión
  async signIn(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).render('auth/signIn', { 
          title: 'Iniciar Sesión', 
          error: 'El email y la contraseña son requeridos.' 
        });
      }

      // Llamar al servicio para autenticar
      const result = await authService.signIn({ email, password });

      // Si el servicio devuelve un error o null
      if (!result || !result.token) {
        console.warn("⚠️ No se recibió token del servicio de autenticación");
        return res.status(401).render('auth/signIn', { 
          title: 'Iniciar Sesión',
          error: 'Credenciales inválidas. Intenta nuevamente.'
        });
      }

      const { token } = result;

      // Guardar token en cookie httpOnly
      res.cookie('jwt', token, {
        httpOnly: true,
        secure: false, // Cambia a true si usas HTTPS
        sameSite: 'lax',
        maxAge: 3600000, // 1 hora
      });

      // Decodificar token para decidir redirección
      const decoded = jwt.decode(token);
      console.log("🎟️ Token decodificado:", decoded);

      // Redirigir según el rol
      if (decoded?.roles?.includes('admin')) {
        console.log("➡️ Redirigiendo a /dashboard/admin");
        return res.redirect('/dashboard/admin');
      } else if (decoded?.roles?.includes('user')) {
        console.log("➡️ Redirigiendo a /dashboard/user");
        return res.redirect('/dashboard/user');
      } else {
        console.warn("⚠️ Usuario sin roles válidos:", decoded);
        return res.status(403).render('errors/403', {
          title: 'Acceso Denegado',
          message: 'Tu cuenta no tiene un rol asignado.'
        });
      }

    } catch (err) {
      console.error('❌ Error en signIn:', err.message);
      return res.status(401).render('auth/signIn', { 
        title: 'Iniciar Sesión',
        error: 'Credenciales inválidas. Intenta nuevamente.'
      });
    }
  }
}


export default new AuthController();
