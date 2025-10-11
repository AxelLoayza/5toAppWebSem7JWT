export default function authorize(requiredRoles = []) {
  return (req, res, next) => {
    console.log("👤 Usuario autenticado:", req.user);

    if (!req.user || !req.user.roles) {
      return res.status(401).render('errors/403', { 
        title: 'Acceso Denegado',
        message: 'No autorizado'
      });
    }

    // ✅ Si no hay roles requeridos, dejar pasar a cualquier usuario autenticado
    if (requiredRoles.length === 0) return next();

    const userRoles = req.user.roles;
    const hasRole = userRoles.some(r => requiredRoles.includes(r));

    if (!hasRole) {
      return res.status(403).render('errors/403', { 
        title: 'Acceso Denegado',
        message: 'No tienes permisos para acceder a esta página.'
      });
    }

    next();
  };
}
