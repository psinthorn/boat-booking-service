// types/auth.ts - Authentication types extension

declare module "next-auth" {
  interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    userType: string;
  }

  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: string;
      userType: string;
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId: string;
    role: string;
    userType: string;
  }
}

export {};