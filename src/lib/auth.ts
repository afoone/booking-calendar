import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { db } from "@/lib/db";
import { compare } from "bcryptjs";

// NextAuth configuration for SchedulePro
export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await db.user.findUnique({
          where: {
            email: credentials.email,
          },
          include: {
            business: true,
          },
        });

        if (!user || !user.password) {
          return null;
        }

        const passwordMatch = await compare(credentials.password, user.password);

        if (!passwordMatch) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          business: user.business
            ? {
                id: user.business.id,
                name: user.business.name,
                slug: user.business.slug,
              }
            : null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.business = user.business;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.business = token.business as {
          id: string;
          name: string;
          slug: string;
        } | null;
      }
      return session;
    },
  },
};

declare module "next-auth" {
  interface User {
    business?: {
      id: string;
      name: string;
      slug: string;
    } | null;
  }
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      business?: {
        id: string;
        name: string;
        slug: string;
      } | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    business?: {
      id: string;
      name: string;
      slug: string;
    } | null;
  }
}
