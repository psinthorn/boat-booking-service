// NextAuth.js Configuration for Multi-User Authentication
import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { compare } from 'bcryptjs';
import { query } from '../../../../lib/db';
import '../../../../types/auth';

export const authOptions: NextAuthOptions = {
  providers: [
    // Credentials Provider for Multi-User Login
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        userType: { label: 'User Type', type: 'text' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          console.log('Missing credentials');
          return null;
        }

        try {
          console.log('Attempting login for:', credentials.email, 'as', credentials.userType);
          
          let user = null;
          let result;

          // For development/testing, allow a simple admin login
          if (credentials.email === 'admin@example.com' && credentials.password === 'admin123') {
            return {
              id: '1',
              email: 'admin@example.com',
              name: 'Admin User',
              role: 'SUPER_ADMIN',
              userType: 'admin',
            };
          }

          // Query based on specified user type for efficiency
          switch (credentials.userType) {
            case 'admin':
              result = await query(
                'SELECT id, email, password_hash, name, role, is_active, \'admin\' as user_type FROM admin_users WHERE email = $1',
                [credentials.email]
              );
              user = result.rows[0];
              break;

            case 'b2b':
              result = await query(
                'SELECT id, email, password_hash, company_name as name, is_active, email_verified, \'b2b\' as user_type FROM b2b_users WHERE email = $1',
                [credentials.email]
              );
              user = result.rows[0];
              
              // For B2B users, check if email is verified
              if (user && !user.email_verified) {
                console.log('B2B user email not verified');
                return null;
              }
              break;

            case 'user':
            default:
              result = await query(
                'SELECT id, email, password_hash, name, is_active, email_verified, \'user\' as user_type FROM regular_users WHERE email = $1',
                [credentials.email]
              );
              user = result.rows[0];
              
              // For regular users, check if email is verified
              if (user && !user.email_verified) {
                console.log('Regular user email not verified');
                return null;
              }
              break;
          }

          console.log('Query result:', {
            rowCount: result?.rows?.length || 0,
            hasUser: !!user,
            userType: user?.user_type
          });

          if (!user || !user.is_active) {
            console.log('User not found or inactive:', {
              userExists: !!user,
              isActive: user?.is_active
            });
            return null;
          }

          console.log('User found:', {
            id: user.id,
            email: user.email,
            userType: user.user_type,
            role: user.role || 'N/A',
            hasPasswordHash: !!user.password_hash
          });

          // Verify password
          const isPasswordValid = await compare(credentials.password, user.password_hash);
          console.log('Password validation result:', isPasswordValid);

          if (!isPasswordValid) {
            console.log('Invalid password');
            return null;
          }

          console.log('Login successful for:', user.email);
          return {
            id: user.id.toString(),
            email: user.email,
            name: user.name,
            role: user.role || 'admin', // Default to admin for admin_users table
            userType: user.user_type,
          };
        } catch (error) {
          console.error('Auth error:', error);
          return null;
        }
      }
    }),

    // Google OAuth Provider (optional)
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: 'openid email profile',
          hd: process.env.GOOGLE_WORKSPACE_DOMAIN, // Optional: restrict to specific domain
        },
      },
    }),
  ],

  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },

  session: {
    strategy: 'jwt',
    maxAge: 8 * 60 * 60, // 8 hours
  },

  callbacks: {
    async jwt({ token, user, account }) {
      // Initial sign in
      if (account && user) {
        return {
          ...token,
          role: user.role,
          userType: user.userType,
          userId: user.id,
        };
      }

      // Return previous token if the access token has not expired yet
      return token;
    },

    async session({ session, token }) {
      return {
        ...session,
        user: {
          ...session.user,
          id: token.userId as string,
          role: token.role as string,
          userType: token.userType as string,
        },
      };
    },

    async redirect({ url, baseUrl, token }) {
      // Handle role-based redirects after successful sign-in
      if (token?.userType === 'admin') {
        return `${baseUrl}/admin`;
      }
      if (token?.userType === 'b2b') {
        return `${baseUrl}/b2b/dashboard`;
      }
      if (token?.userType === 'user') {
        return `${baseUrl}/user/dashboard`;
      }
      
      // Handle custom redirects
      if (url.startsWith('/')) return `${baseUrl}${url}`;
      if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },

    async signIn({ user, account, profile }) {
      // For Google OAuth, check if user is authorized admin
      if (account?.provider === 'google') {
        try {
          const result = await query(
            'SELECT id, role, is_active FROM admin_users WHERE email = $1',
            [user.email]
          );

          const adminUser = result.rows[0];

          if (!adminUser || !adminUser.is_active) {
            return false; // Reject sign-in if not authorized admin
          }

          // Update user object with role
          user.role = adminUser.role;
          user.userType = 'admin';
          user.id = adminUser.id.toString();

          return true;
        } catch (error) {
          console.error('Google sign-in error:', error);
          return false;
        }
      }

      return true;
    },
  },

  events: {
    async signIn({ user, account, isNewUser }) {
      console.log(`Admin sign-in: ${user.email} via ${account?.provider}`);
    },
    async signOut({ token }) {
      console.log(`Admin sign-out: ${token.email}`);
    },
  },

  debug: process.env.NODE_ENV === 'development',
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };