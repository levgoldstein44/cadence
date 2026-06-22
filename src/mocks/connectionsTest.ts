export type Connection = {
  id: number;
  name: string;
  created_at: string;
};

// Client-side in-memory "table" for quick UI testing.
let connections: Connection[] = [
  { id: 1, name: "Mock User", created_at: new Date().toISOString() },
];

let nextId = 2;

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === "1";

export async function mockInsertConnection(name: string): Promise<{ error: null }> {
  connections = [
    ...connections,
    { id: nextId++, name, created_at: new Date().toISOString() },
  ];
  return { error: null };
}

export async function mockSelectConnections(): Promise<{
  data: Connection[];
  error: null;
}> {
  return { data: connections, error: null };
}
