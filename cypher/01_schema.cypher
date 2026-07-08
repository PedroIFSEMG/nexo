// Restricoes de unicidade
CREATE CONSTRAINT usuario_id IF NOT EXISTS
FOR (u:Usuario)
REQUIRE u.id IS UNIQUE;

CREATE CONSTRAINT usuario_username IF NOT EXISTS
FOR (u:Usuario)
REQUIRE u.username IS UNIQUE;

CREATE CONSTRAINT usuario_email IF NOT EXISTS
FOR (u:Usuario)
REQUIRE u.email IS UNIQUE;

CREATE CONSTRAINT post_id IF NOT EXISTS
FOR (p:Post)
REQUIRE p.id IS UNIQUE;

CREATE CONSTRAINT comentario_id IF NOT EXISTS
FOR (c:Comentario)
REQUIRE c.id IS UNIQUE;

// Indices para consultas frequentes
CREATE INDEX post_criado_em IF NOT EXISTS
FOR (p:Post)
ON (p.criadoEm);

CREATE INDEX comentario_criado_em IF NOT EXISTS
FOR (c:Comentario)
ON (c.criadoEm);

