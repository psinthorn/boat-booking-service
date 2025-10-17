// NextAuth.js Type Extensions
import NextAuth from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: 'SUPER_ADMIN' | 'INVENTORY_MANAGER' | 'AGENT' | 'FINANCE';
    };
  }

  interface User {
    id: string;
    email: string;
    name: string;
    role: 'SUPER_ADMIN' | 'INVENTORY_MANAGER' | 'AGENT' | 'FINANCE';
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: 'SUPER_ADMIN' | 'INVENTORY_MANAGER' | 'AGENT' | 'FINANCE';
    userId: string;
  }
}