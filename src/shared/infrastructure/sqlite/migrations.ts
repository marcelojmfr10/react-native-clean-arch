// Cada elemento lleva la base de datos a la versión siguiente: el primero crea la versión 1.
// Una migración ya publicada no se edita ni se reordena; los cambios se agregan al final.
export const migrations: readonly string[] = [
  `
  CREATE TABLE categories (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    icon TEXT NOT NULL,
    color TEXT NOT NULL,
    default_warranty_months INTEGER NOT NULL,
    is_system INTEGER NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE stores (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    website TEXT,
    phone TEXT,
    email TEXT,
    address TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE products (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    brand TEXT,
    model TEXT,
    serial_number TEXT,
    category_id TEXT NOT NULL REFERENCES categories (id) ON DELETE RESTRICT,
    store_id TEXT REFERENCES stores (id) ON DELETE RESTRICT,
    purchase_date TEXT NOT NULL,
    purchase_price_cents INTEGER,
    purchase_price_currency TEXT,
    image_uri TEXT,
    notes TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    CHECK ((purchase_price_cents IS NULL) = (purchase_price_currency IS NULL))
  );
  CREATE INDEX products_category_id ON products (category_id);
  CREATE INDEX products_store_id ON products (store_id);

  CREATE TABLE warranties (
    id TEXT PRIMARY KEY NOT NULL,
    product_id TEXT NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    provider TEXT NOT NULL,
    start_date TEXT NOT NULL,
    duration_months INTEGER NOT NULL,
    policy_number TEXT,
    coverage TEXT,
    contact_phone TEXT,
    contact_email TEXT,
    is_archived INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX warranties_product_id ON warranties (product_id);

  CREATE TABLE reminders (
    id TEXT PRIMARY KEY NOT NULL,
    warranty_id TEXT NOT NULL REFERENCES warranties (id) ON DELETE CASCADE,
    offset_days INTEGER NOT NULL,
    fire_at TEXT NOT NULL,
    notification_id TEXT,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX reminders_warranty_id ON reminders (warranty_id);
  CREATE INDEX reminders_status ON reminders (status);

  CREATE TABLE claims (
    id TEXT PRIMARY KEY NOT NULL,
    warranty_id TEXT NOT NULL REFERENCES warranties (id) ON DELETE CASCADE,
    issue TEXT NOT NULL,
    status TEXT NOT NULL,
    ticket_number TEXT,
    opened_at TEXT NOT NULL,
    resolved_at TEXT,
    resolution TEXT,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX claims_warranty_id ON claims (warranty_id);

  -- El dueño puede estar en tres tablas. Las columnas generadas permiten tener una clave
  -- foránea a cada una, para que el dueño exista y sus adjuntos se eliminen con él.
  CREATE TABLE attachments (
    id TEXT PRIMARY KEY NOT NULL,
    owner_type TEXT NOT NULL CHECK (owner_type IN ('product', 'warranty', 'claim')),
    owner_id TEXT NOT NULL,
    kind TEXT NOT NULL,
    file_uri TEXT NOT NULL,
    file_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    product_id TEXT GENERATED ALWAYS AS (CASE owner_type WHEN 'product' THEN owner_id END) STORED
      REFERENCES products (id) ON DELETE CASCADE,
    warranty_id TEXT GENERATED ALWAYS AS (CASE owner_type WHEN 'warranty' THEN owner_id END) STORED
      REFERENCES warranties (id) ON DELETE CASCADE,
    claim_id TEXT GENERATED ALWAYS AS (CASE owner_type WHEN 'claim' THEN owner_id END) STORED
      REFERENCES claims (id) ON DELETE CASCADE
  );
  CREATE INDEX attachments_product_id ON attachments (product_id);
  CREATE INDEX attachments_warranty_id ON attachments (warranty_id);
  CREATE INDEX attachments_claim_id ON attachments (claim_id);
  CREATE INDEX attachments_owner ON attachments (owner_id, owner_type);

  -- La configuración es única: solo admite la fila 1.
  CREATE TABLE settings (
    id INTEGER PRIMARY KEY NOT NULL CHECK (id = 1),
    currency TEXT NOT NULL,
    locale TEXT NOT NULL,
    reminder_offsets_days TEXT NOT NULL,
    notifications_enabled INTEGER NOT NULL,
    theme TEXT NOT NULL,
    expiring_threshold_days INTEGER NOT NULL
  );
  `,
  `
  ALTER TABLE settings ADD COLUMN default_warranty_months INTEGER NOT NULL DEFAULT 12;
  `,
];
