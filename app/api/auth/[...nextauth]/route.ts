import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
// import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  // adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { role: true }
        });
      console.log("Authorizing user:", credentials.email, "Found user:", !!user);
        if (!user || !user.passwordHash) return null;
        const valid = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!valid) return null;
        // NextAuth expects an object with at least an `id` and `email`
        return { 
          id: user.id.toString(), 
          email: user.email, 
          name: `${user.firstName} ${user.lastName}`, 
          role: user.role?.name || 'USER',
          department: user.department,
          accountStatus: user.accountStatus
        } as any;
      },
    }),
  ],

  session: { strategy: "jwt" },

  pages: {
    signIn: "/signin",
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        // @ts-ignore
        token.role = (user as any).role ?? token.role;
        // @ts-ignore
        token.id = (user as any).id ?? token.id;
        // @ts-ignore
        token.department = (user as any).department ?? token.department;
        // @ts-ignore
        token.accountStatus = (user as any).accountStatus ?? token.accountStatus;
      }
      return token;
    },
    async session({ session, token }) {
      // @ts-ignore
      session.user = session.user || {};
      // @ts-ignore
      session.user.id = token.id as string;
      // @ts-ignore
      session.user.role = token.role as string;
      // @ts-ignore
      session.user.department = token.department as string;
      // @ts-ignore
      session.user.accountStatus = token.accountStatus as string;
      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };