import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Role from '../models/Role.js';

export default async function authenticate(req, res, next) {
  const cookies = req.cookies || {}; // 👈 evita TypeError
  const authHeader = req.headers.authorization || req.cookies.jwt ;


  const token = authHeader && authHeader.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : authHeader;

  if (!token) {
    return res
      .status(401)
      .render('errors/403', { title: 'Acceso Denegado', message: 'Token faltante' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("🎟️ Token decodificado:", decoded);

    const user = await User.findById(decoded.sub).populate("roles");
    if (!user) {
      return res
        .status(401)
        .render('errors/403', { title: 'Acceso Denegado', message: 'Usuario no encontrado' });
    }

    req.user = {
      id: user._id,
      email: user.email,
      roles: user.roles.map(r => r.name),
    };

    next();
  } catch (err) {
    console.error("❌ Error de autenticación:", err.message);
    return res
      .status(401)
      .render('errors/403', { title: 'Acceso Denegado', message: 'Token inválido' });
  }
}
