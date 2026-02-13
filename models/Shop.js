import mongoose from 'mongoose';

const ShopSchema = new mongoose.Schema({
  // --- IDENTIFICATION UNIQUE ---
  shopName: { 
    type: String, 
    required: [true, "Le nom de la boutique est obligatoire"], 
    unique: true, 
    trim: true,
    minlength: [3, "Le nom doit contenir au moins 3 caractères"]
  },
  
  // --- PROPRIÉTAIRE ---
  ownerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },

  // --- COORDONNÉES & FACTURATION ---
  description: { type: String, trim: true },
  address: {
    street: String,
    city: String,
    country: { type: String, default: 'Congo' }
  },
  phone: { type: String },
  emailContact: { type: String }, // Email public de la boutique
  website: { type: String },

  // --- CONFIGURATION MÉTIER ---
  currency: { 
    type: String, 
    default: 'EUR', 
    enum: ['EUR', 'USD', 'CFA', 'MAD'] // Ajoute les devises que tu souhaites supporter
  },
  taxRate: { 
    type: Number, 
    default: 0 // Pourcentage de TVA par défaut
  },
  logoUrl: { 
    type: String, 
    default: '/default-shop-logo.png' 
  },

  // --- PARAMÈTRES DE NOTIFICATION ---
  settings: {
    lowStockAlert: { type: Boolean, default: true },
    dailyReportEmail: { type: Boolean, default: false }
  },

  // --- MÉDATA ---
  status: { 
    type: String, 
    enum: ['ACTIVE', 'SUSPENDED', 'CLOSED'], 
    default: 'ACTIVE' 
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Remplacez votre bloc actuel par celui-ci :
ShopSchema.pre('save', function() {
  this.updatedAt = Date.now();
  // Plus besoin de next() ici dans les versions récentes
});

export default mongoose.models.Shop || mongoose.model('Shop', ShopSchema);