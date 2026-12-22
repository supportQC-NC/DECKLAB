import AdminLog from "../models/AdminLogModel.js";

// Trace une action d'administration. Ne doit jamais faire échouer l'action
// elle-même : une erreur de journalisation est loguée côté serveur.
const logAdminAction = async (actor, action, { targetType, targetId, details } = {}) => {
  try {
    await AdminLog.create({
      actor: actor._id,
      actorEmail: actor.email,
      action,
      targetType,
      targetId: targetId ? String(targetId) : undefined,
      details,
    });
  } catch (error) {
    console.error(`[adminLog] Échec de journalisation (${action}) : ${error.message}`);
  }
};

export default logAdminAction;
