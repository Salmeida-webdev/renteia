CREATE TABLE workspaces (id TEXT PRIMARY KEY, token_hash TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE tenants (id TEXT PRIMARY KEY, workspace_id TEXT NOT NULL REFERENCES workspaces(id), slug TEXT NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)), UNIQUE(workspace_id,slug));
--> statement-breakpoint
CREATE TABLE users (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL REFERENCES tenants(id), email TEXT NOT NULL, role TEXT NOT NULL, ref_id TEXT, salt TEXT NOT NULL, password_hash TEXT NOT NULL, UNIQUE(tenant_id,email));
--> statement-breakpoint
CREATE TABLE sessions (token_hash TEXT PRIMARY KEY, workspace_id TEXT NOT NULL REFERENCES workspaces(id), user_id TEXT NOT NULL REFERENCES users(id), expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE entities (tenant_id TEXT NOT NULL REFERENCES tenants(id), kind TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)), created_at INTEGER NOT NULL, PRIMARY KEY(tenant_id,kind,id));
--> statement-breakpoint
CREATE TABLE bookings (tenant_id TEXT NOT NULL REFERENCES tenants(id), id TEXT NOT NULL, client_id TEXT NOT NULL, pro_id TEXT NOT NULL, services TEXT NOT NULL CHECK(json_valid(services)), start INTEGER NOT NULL, finish INTEGER NOT NULL, price INTEGER NOT NULL, status TEXT NOT NULL, credit_id TEXT, notes TEXT NOT NULL DEFAULT '', PRIMARY KEY(tenant_id,id));
--> statement-breakpoint
CREATE INDEX bookings_calendar ON bookings(tenant_id,pro_id,start,finish);
--> statement-breakpoint
CREATE TABLE sales (tenant_id TEXT NOT NULL REFERENCES tenants(id), id TEXT NOT NULL, booking_id TEXT NOT NULL, client_id TEXT NOT NULL, pro_id TEXT NOT NULL, gross INTEGER NOT NULL, discount INTEGER NOT NULL, total INTEGER NOT NULL, commission INTEGER NOT NULL, payments TEXT NOT NULL CHECK(json_valid(payments)), created_at INTEGER NOT NULL, PRIMARY KEY(tenant_id,id), UNIQUE(tenant_id,booking_id));
--> statement-breakpoint
CREATE TABLE ledger (tenant_id TEXT NOT NULL REFERENCES tenants(id), id TEXT NOT NULL, source TEXT NOT NULL, type TEXT NOT NULL, category TEXT NOT NULL, amount INTEGER NOT NULL, method TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY(tenant_id,id), UNIQUE(tenant_id,source));
--> statement-breakpoint
CREATE TABLE subscriptions (tenant_id TEXT NOT NULL REFERENCES tenants(id), id TEXT NOT NULL, client_id TEXT NOT NULL, plan_id TEXT NOT NULL, credits INTEGER NOT NULL, reserved INTEGER NOT NULL DEFAULT 0, expires INTEGER NOT NULL, status TEXT NOT NULL, PRIMARY KEY(tenant_id,id));
--> statement-breakpoint
CREATE TABLE cash (tenant_id TEXT NOT NULL REFERENCES tenants(id), id TEXT NOT NULL, operator TEXT NOT NULL, opening INTEGER NOT NULL, counted INTEGER, expected INTEGER, status TEXT NOT NULL, created_at INTEGER NOT NULL, closed_at INTEGER, notes TEXT NOT NULL DEFAULT '', PRIMARY KEY(tenant_id,id));
--> statement-breakpoint
CREATE UNIQUE INDEX cash_one_open ON cash(tenant_id) WHERE status='aberto';
--> statement-breakpoint
CREATE TABLE reviews (tenant_id TEXT NOT NULL REFERENCES tenants(id), id TEXT NOT NULL, booking_id TEXT NOT NULL, client_id TEXT NOT NULL, pro_id TEXT NOT NULL, rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5), comment TEXT NOT NULL, public INTEGER NOT NULL, reply TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL, PRIMARY KEY(tenant_id,id), UNIQUE(tenant_id,booking_id));
--> statement-breakpoint
CREATE TABLE notifications (tenant_id TEXT NOT NULL REFERENCES tenants(id), id TEXT NOT NULL, client_id TEXT, booking_id TEXT, type TEXT NOT NULL, message TEXT NOT NULL, due INTEGER NOT NULL, status TEXT NOT NULL, PRIMARY KEY(tenant_id,id));
--> statement-breakpoint
CREATE TABLE conversations (tenant_id TEXT NOT NULL REFERENCES tenants(id), id TEXT NOT NULL, client_id TEXT, mode TEXT NOT NULL, messages TEXT NOT NULL CHECK(json_valid(messages)), updated_at INTEGER NOT NULL, PRIMARY KEY(tenant_id,id));
--> statement-breakpoint
CREATE TABLE audit (tenant_id TEXT NOT NULL REFERENCES tenants(id), id TEXT NOT NULL, actor TEXT NOT NULL, action TEXT NOT NULL, detail TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY(tenant_id,id));
--> statement-breakpoint
CREATE TABLE blocks (tenant_id TEXT NOT NULL REFERENCES tenants(id), id TEXT NOT NULL, pro_id TEXT NOT NULL, start INTEGER NOT NULL, finish INTEGER NOT NULL, reason TEXT NOT NULL, PRIMARY KEY(tenant_id,id));
--> statement-breakpoint
CREATE TABLE commission_payments (tenant_id TEXT NOT NULL REFERENCES tenants(id), sale_id TEXT NOT NULL, paid_at INTEGER NOT NULL, actor TEXT NOT NULL, PRIMARY KEY(tenant_id,sale_id));
--> statement-breakpoint
CREATE TABLE login_limits (workspace_id TEXT PRIMARY KEY REFERENCES workspaces(id), attempts INTEGER NOT NULL, until_at INTEGER NOT NULL);
