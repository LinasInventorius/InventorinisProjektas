-- Vartotojų paskyros
CREATE TABLE IF NOT EXISTS users (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_name VARCHAR(255) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Vartotojų prisijungimo duomenys (slaptažodžių hash'ai)
CREATE TABLE IF NOT EXISTS user_credentials (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  password_hash TEXT NOT NULL
);

-- Vartotojų profiliai
CREATE TABLE IF NOT EXISTS profiles (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100),
  last_name VARCHAR(100)
);

-- Rolės
CREATE TABLE IF NOT EXISTS roles (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS user_roles (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, role_id)
);

-- Leidimai
CREATE TABLE IF NOT EXISTS permissions (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  action VARCHAR(100) NOT NULL,
  resource VARCHAR(100) NOT NULL,
  UNIQUE (action, resource)
);

-- Rolių ir leidimų ryšys
CREATE TABLE IF NOT EXISTS role_permissions (
  role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id INTEGER NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

-- Kategorijos
CREATE TABLE IF NOT EXISTS category (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category_name VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Daiktai (user_id gali būti NULL, kai daiktas niekam nepriskirtas)
CREATE TABLE IF NOT EXISTS items (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category_id INTEGER NOT NULL REFERENCES category(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  count INTEGER NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'priskirtas'
    CHECK (status IN ('priskirtas', 'sandėlyje', 'priežiuroje')),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- ==================================================================

-- Rolės (turi būti įterptos PRIEŠ user_roles ir role_permissions)
INSERT INTO roles (name)
VALUES ('user'), ('admin')
ON CONFLICT (name) DO NOTHING;

-- Leidimai
INSERT INTO permissions (resource, action)
VALUES
  ('profile', 'read'),
  ('profile', 'create'),
  ('users', 'read'),
  ('users', 'delete')
ON CONFLICT (action, resource) DO NOTHING;


-- Testiniai vartotojai
INSERT INTO users (user_name, email)
VALUES
  ('admin', 'admin@example.com'),
  ('user', 'user@example.com')
ON CONFLICT (email) DO NOTHING;

-- Testinių vartotojų slaptažodžiai
INSERT INTO user_credentials (user_id, password_hash)
SELECT u.id, c.password_hash
FROM users u
JOIN (VALUES
  ('admin@example.com', '$argon2id$v=19$m=65536,t=3,p=4$1FvwcIuJ4kJeLBvUeJaFxQ$N9SpqDTbPUtPaUz2XXutfx5SVJxzkB66/9BS+FwD4GA'), 
  ('user@example.com', '$argon2id$v=19$m=65536,t=3,p=4$yk+R3Y5C7jh6jfyB6gACzQ$aBl9o7VdRRJKeXAL/HOR1WO0/GBntF62CVdxNuihfFM')
) AS c (email, password_hash) ON c.email = u.email
ON CONFLICT (user_id) DO NOTHING;

-- Testiniai profiliai
INSERT INTO profiles (user_id, name)
SELECT id, 'Administratorius'
FROM users
WHERE email = 'admin@example.com'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO profiles (user_id, name)
SELECT id, 'Paprastas vartotojas'
FROM users
WHERE email = 'user@example.com'
ON CONFLICT (user_id) DO NOTHING;

-- Rolių priskyrimas vartotojams
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
CROSS JOIN roles r
WHERE (u.email = 'admin@example.com' AND r.name = 'admin')
   OR (u.email = 'user@example.com' AND r.name = 'user')
ON CONFLICT (user_id, role_id) DO NOTHING;

-- Leidimų priskyrimas rolėms
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE (r.name = 'user' AND p.resource = 'profile')
   OR r.name = 'admin'
ON CONFLICT (role_id, permission_id) DO NOTHING;