import mongoose from "mongoose";

// Journal d'administration (CLAUDE.md §13, DEC-016) : chaque action admin est
// tracée — qui, quoi, sur quoi, quand. Jamais supprimé par l'interface.
const adminLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    actorEmail: { type: String, required: true },
    action: { type: String, required: true }, // ex. "user.role.update"
    targetType: String, // ex. "User", "Setting"
    targetId: String,
    details: Object, // avant/après, valeurs — jamais de donnée sensible
  },
  { timestamps: true }
);

adminLogSchema.index({ createdAt: -1 });

const AdminLog = mongoose.model("AdminLog", adminLogSchema);
export default AdminLog;
