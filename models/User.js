import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'admin' }, // utile si tu as des employés plus tard
  createdAt: { type: Date, default: Date.now },
  shops: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Shop' }] // Référence aux boutiques de l'utilisateur
});

export default mongoose.models.User || mongoose.model('User', UserSchema);