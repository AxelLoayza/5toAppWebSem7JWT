import authService from '../services/AuthService.js';




class AuthController {
  async signUp(req, res, next) {
    try {
      const { username, email, password, roles } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "El email y password son requeridos" });
      }

      const user = await authService.signUp({ name: username, email, password, roles });
      res.status(201).json({ message: "Usuario registrado", user });
    } catch (error) {
      next(error);
    }
  }

  async signIn(req, res, next) {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "El email y password son requeridos" });
      }

      const token = await authService.signIn({ email, password });
      return res.status(200).json(token);
    } catch (err) {
      next(err);
    }
  }
}

export default new AuthController();
