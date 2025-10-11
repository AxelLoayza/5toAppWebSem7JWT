import bcrypt from 'bcrypt';
import userRepository from '../repositories/UserRepository.js';
import roleRepository from '../repositories/RoleRepository.js';

const seedUsers = async () => {
    try {
        const email = "admin@system.com";

        // Verifica si ya existe el admin
        const existing = await userRepository.findByEmail(email);
        if (existing) {
            console.log("usuario amdin ya ha sido registrado");
            return;
        }

        // Crea el rol admin si no existe
        let roleAdmin = await roleRepository.findByName("admin");
        if (!roleAdmin) {
            roleAdmin = await roleRepository.create({ name: "admin" });
        }

        const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS ?? '10', 10);
        const hashed = await bcrypt.hash("admin123", saltRounds);

        const adminUser = await userRepository.create({
            name: "Admin",
            lastName: "Principal",
            email,
            password: hashed,
            phoneNumber: "985441211",
            birthdate: new Date("1990-01-01"),
            url_profile: "https://i.pravatar.cc/300",
            address: "Dirección principal",
            roles: [roleAdmin._id]
        });

        console.log("🎉 Usuario admin creado:", adminUser.email);
    } catch (error) {
        console.error("❌ Error creando usuario admin:", error.message);
    }
};

export default seedUsers;
