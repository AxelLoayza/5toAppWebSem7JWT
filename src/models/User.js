import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true, 
    trim: true 
  },

    password: { 
    type: String, 
    required: true,
    trim: true
    },


  roles: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Role' 
  }],

  name: { 
    type: String,
    required: true
  },

  lastName: { 
    type: String, 
    required: true
  },

  phoneNumber: { 
    type: String, 
    required: true
  },

  birthdate: { 
    type: Date, 
    required: true,
    validate: {
      validator: function(value) {
        if (!value || isNaN(new Date(value).getTime())) return false; // ❗ Evita errores si no llega bien
        const birth = new Date(value);
        const ageDifMs = Date.now() - birth.getTime();
        const ageDate = new Date(ageDifMs);
        const age = Math.abs(ageDate.getUTCFullYear() - 1970);
        return age >= 18;
      },
      message: "El usuario debe ser mayor de 18 años.",
    },
  },

  url_profile: { 
    type: String 
  },

  address: { 
    type: String 
  }
  
}, { timestamps: true });

export default mongoose.model('User', UserSchema);
