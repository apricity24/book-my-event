import type Database from 'better-sqlite3';

export type Role = 'user' | 'admin';

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
}

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
}

const toRecord = (row: UserRow): UserRecord => ({
  id: row.id,
  name: row.name,
  email: row.email,
  passwordHash: row.password_hash,
  role: row.role,
});

export const toPublicUser = ({ id, name, email, role }: UserRecord): PublicUser => ({
  id,
  name,
  email,
  role,
});

export function createUserRepository(db: Database.Database) {
  const byEmail = db.prepare('SELECT * FROM users WHERE email = ?');
  const byId = db.prepare('SELECT * FROM users WHERE id = ?');
  const insert = db.prepare(
    'INSERT INTO users (name, email, password_hash, role) VALUES (@name, @email, @passwordHash, @role)',
  );

  return {
    findByEmail(email: string): UserRecord | undefined {
      const row = byEmail.get(email) as UserRow | undefined;
      return row && toRecord(row);
    },
    findById(id: number): UserRecord | undefined {
      const row = byId.get(id) as UserRow | undefined;
      return row && toRecord(row);
    },
    create(user: Omit<UserRecord, 'id'>): UserRecord {
      const info = insert.run(user);
      return { ...user, id: Number(info.lastInsertRowid) };
    },
  };
}

export type UserRepository = ReturnType<typeof createUserRepository>;
