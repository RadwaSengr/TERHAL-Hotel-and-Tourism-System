/**
 * Audit Logging Helper (utils/audit.js)
 * Automatically records sensitive system actions for compliance & MIS oversight.
 */
const db = require('../db');

function logAudit(actorId, actorName, actionType, entityName, details) {
  try {
    const detailStr = typeof details === 'object' ? JSON.stringify(details) : String(details || '');
    db.prepare(`
      INSERT INTO audit_logs (actor_id, actor_name, action_type, entity_name, details)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      actorId || null,
      actorName || 'System',
      actionType,
      entityName,
      detailStr
    );
  } catch (err) {
    console.error('Failed to write audit log:', err.message);
  }
}

module.exports = { logAudit };
