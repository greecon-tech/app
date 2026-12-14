-- A second login in the published demo, for the no-account entrance (apps/web/src/app/demo/route.ts, served at /demo): anyone
-- who scans the QR code or follows the link is signed in as this one. It is a "viewer", so what a stranger can do in the shared
-- demo is look: every read permission, nothing that changes anything (docs/07-security-and-rbac.md). demo@greecon.earth keeps
-- the "operator" role for sales demos where a person from Greecon is showing the controls.
-- Same published password and same rule as that account ("demo123", 006_split_demo_and_real_tenant.sql): it only ever shows
-- simulated data, and nothing here is a real account. Upserts by (tenant_id, email), so running it again changes nothing.
INSERT INTO users (id, tenant_id, email, name, status, password_hash)
VALUES (
  'ffffffff-ffff-4fff-8fff-ffffffffff12',
  '11111111-1111-4111-8111-111111111111',
  'demo-viewer@greecon.earth',
  'Greecon Demo (view only)',
  'active',
  '$2b$10$rO6OR6h6aLLvqMcc73USp.n8sLZCkd5uLC988scCXBqG9xQaO34mm'
)
ON CONFLICT (tenant_id, email) DO UPDATE SET name = EXCLUDED.name, status = EXCLUDED.status, password_hash = EXCLUDED.password_hash;

INSERT INTO memberships (id, tenant_id, user_id, role)
SELECT 'ffffffff-ffff-4fff-8fff-ffffffffff13', u.tenant_id, u.id, 'viewer'
FROM users u
WHERE u.tenant_id = '11111111-1111-4111-8111-111111111111' AND u.email = 'demo-viewer@greecon.earth'
ON CONFLICT (tenant_id, user_id) DO UPDATE SET role = EXCLUDED.role;
