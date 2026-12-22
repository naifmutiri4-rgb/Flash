import { redact } from '../lib/log.js';
import { paging } from '../lib/validate.js';
/** Append-only (no UPDATE/DELETE grant, plus a trigger). Written in the same transaction as the change it describes. */
export async function audit(c, actor, action, entity, entityId, before, after) {
  await c.query(`INSERT INTO audit_log (store_id, actor_id, actor_name, action, entity, entity_id, before, after, ip)
    VALUES (fs_ctx_store(), $1, $2, $3, $4, $5, $6, $7, $8)`,
  [actor?.id || null, actor?.name || actor?.email || (actor?.id ? '' : 'system'), action, entity, String(entityId ?? ''), before ? JSON.stringify(redact(before)) : null, after ? JSON.stringify(redact(after)) : null, actor?.ip || '']);
}
export const listAudit = (db, storeId, query) => db.withStore(storeId, async (c) => {
  const { page, pageSize, offset } = paging(query, { size: 50 });
  const args = [query.entity ? String(query.entity) : null, query.action ? `${String(query.action)}%` : null];
  const where = '($1::text IS NULL OR entity = $1) AND ($2::text IS NULL OR action LIKE $2)';
  const total = (await c.query(`SELECT count(*) AS n FROM audit_log WHERE ${where}`, args)).rows[0].n;
  const { rows } = await c.query(`SELECT * FROM audit_log WHERE ${where} ORDER BY id DESC LIMIT ${pageSize} OFFSET ${offset}`, args);
  return { items: rows.map((r) => ({ id: r.id, actor: { id: r.actor_id, name: r.actor_name }, action: r.action, entity: r.entity, entityId: r.entity_id, before: r.before, after: r.after, ip: r.ip, at: r.at })), page, pageSize, total };
});
