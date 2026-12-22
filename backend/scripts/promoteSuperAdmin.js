// backend/scripts/promoteSuperAdmin.js
// Promotion contrôlée d'un compte existant au rôle superadmin (DEC-016).
// Usage : npm run superadmin:promote -- utilisateur@exemple.com
import "../loadEnv.js";
import "../config/dnsFix.js";
import mongoose from "mongoose";
import User from "../models/UserModel.js";

const email = process.argv[2];
if (!email) {
  console.error("Usage : npm run superadmin:promote -- <email>");
  process.exit(1);
}

try {
  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    console.error(`Aucun compte pour ${email}`);
    process.exit(1);
  }
  if (!user.isEmailVerified) {
    console.error(`Le compte ${email} n'est pas vérifié — promotion refusée.`);
    process.exit(1);
  }
  user.role = "superadmin";
  await user.save({ validateBeforeSave: false });
  console.log(`✅ ${user.name} <${user.email}> est maintenant superadmin.`);
  process.exit(0);
} catch (error) {
  console.error(`Erreur : ${error.message}`);
  process.exit(1);
}
