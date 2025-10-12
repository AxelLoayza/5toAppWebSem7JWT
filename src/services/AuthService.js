import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import userRepository from '../repositories/UserRepository.js';
import Role from "../models/Role.js";
import User from "../models/User.js";

class AuthService {
  async signUp({ name, lastName, phoneNumber, birthdate, address, email, password }) {
    // ✅ Validar formato de contraseña antes del hash
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[#\$%&*@])[A-Za-z\d#\$%&*@]{8,}$/;
    if (!passwordRegex.test(password)) {
      const err = new Error("La contraseña debe tener mínimo 8 caracteres, al menos 1 mayúscula, 1 dígito y 1 caracter especial (#$%&*@).");
      err.status = 400;
      throw err;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // ✅ Rol por defecto: "user"
    const userRole = await Role.findOne({ name: "user" });
    if (!userRole) {
      const err = new Error("El rol 'user' no existe en la base de datos.");
      err.status = 500;
      throw err;
    }

    const user = new User({
      name,
      lastName,
      phoneNumber,
      birthdate,
      address,
      email,
      password: hashedPassword,
      roles: [userRole._id],
    });

    await user.save();
    return user;
  }

  async signIn({ email, password }) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      const err = new Error('Credenciales inválidas');
      err.status = 401;
      throw err;
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      const err = new Error('Credenciales inválidas');
      err.status = 401;
      throw err;
    }

    // 🔍 Cargar los roles con populate, si no están poblados
    await user.populate('roles');

    // ✅ Extraer nombres de roles correctamente
    const userRoles = user.roles.map(r => r.name);

    const token = jwt.sign(
      { sub: user._id, roles: userRoles ,     name: user.name,
    email: user.email,},
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

    return { token };
  }
}

export default new AuthService();
