// NextAuth.js Configuration (Phase 9)
import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        // TODO: Implement user authentication
        // - Validate credentials against database
        // - Return user object if valid
        // - Return null if invalid
        
        if (credentials?.email && credentials?.password) {
          // Placeholder user object with required userType property
          return {
            id: '1',
            email: credentials.email,
            name: 'Admin User',
            role: 'SUPER_ADMIN' as const,
            userType: 'admin' as const
          };
        }
        return null;
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.userType = (user as any).userType;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).userType = token.userType;
      }
      return session;
    }
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
};