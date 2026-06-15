import type { RoleName, SafeUser } from '$lib/server/types';

declare global {
  namespace App {
    interface Locals {
      user: SafeUser | null;
      role: RoleName | null;
    }
  }
}

export {};
