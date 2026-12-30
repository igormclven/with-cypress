import type { User } from "./types";

export interface DemoAccount extends User {
  password: string;
}

export const DEMO_ACCOUNTS: readonly DemoAccount[] = [
  {
    id: "u-ana",
    name: "Ana Torres",
    email: "ana@faro.dev",
    role: "Producto",
    password: "faro1234",
  },
  {
    id: "u-luis",
    name: "Luis Gómez",
    email: "luis@faro.dev",
    role: "Ingeniería",
    password: "faro1234",
  },
];

export const DEFAULT_DEMO_ACCOUNT = DEMO_ACCOUNTS[0]!;

export function toPublicUser(account: DemoAccount): User {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
  };
}
