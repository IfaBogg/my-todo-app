import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: string;
      department: string;
      accountStatus: string;
    };
  }

  interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    department: string;
    accountStatus: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    department: string;
    accountStatus: string;
  }
}