import { dbConnect } from "@/lib/dbConnect";
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
// demo user list
const userList = [
  { name: "bablu", password: "1234" },
  { name: "dablu", password: "5678" },
  { name: "gablu", password: "1122" },
];

export const authOptions = {
  // Configure one or more authentication providers
  providers: [
    CredentialsProvider({
      // sign in With Email & Password)
      name: "Email & Password",

      // form input

      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "Enter email",
        },
        password: {
          label: "Password",
          type: "password",
          placeholder: "Enter password",
        },
        // secretCode: {
        //   label: "Secret Code",
        //   type: "number",
        //   placeholder: "enter code",
        // },
      },

      // find user
      async authorize(credentials, req) {
        const { email, password } = credentials;
        // const user = userList.find((u) => u.name == username);
        //  now mongo db connect kore user data nibo
        const user = await dbConnect("users").findOne({ email });
        // if !user => error
        if (!user) return null;

        // match password
        // const isPassWordOk = user.password == password;

        // now match password with comapare bcrypt

        const isPassWordOk = await bcrypt.compare(password, user.password);
        if (isPassWordOk) {
          return user;
        }

        return null;
      },
    }),
    // ...add more providers here
  ],
  callbacks: {
    async signIn({ user, account, profile, email, credentials }) {
      return true;
    },
    async redirect({ url, baseUrl }) {
      return baseUrl;
    },
    async session({ session, token, user }) {
      if(token){
        session.role = token.role,
        session.contactNo= token.contactNo
      }
      return session;
    },
    async jwt({ token, user, account, profile, isNewUser }) {
      if(user){
        token.email = user.email,
        token.role = user.role
        token.contactNo = user.contactNo
      }
      return token;
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
