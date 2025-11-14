import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/dbConnect';
import UserModel from '@/model/User.model';

export const authOptions ={
  providers: [
    CredentialsProvider({
      id: 'credentials',
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
  async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        await dbConnect();
        try {
          const user = await UserModel.findOne({
              email: credentials.email ,
          })
          if (!user) {
            throw new Error('No user found with this email or phone number');
          }
          if (!user.isVerified) {
            // Prevent login if the user is not verified  
            throw new Error('Please verify your account before logging in');
            //TODO: Resend verification code logic can be added here and alert user to check their email/phone
          }
          const isPasswordCorrect = await bcrypt.compare(
            credentials.password,
            user.password
          );
          if (!isPasswordCorrect) {
            throw new Error('Incorrect password');
          }
          
          // Convert MongoDB document to a plain object with correct types
          const userToReturn = {
            id: user._id.toString(),  // NextAuth expects 'id', not '_id'
            email: user.email,
            isVerified: user.isVerified,
          };
          
          return userToReturn;
        } catch (err) {
          throw new Error(err.message);
        }
      },
    }),
  ],
  callbacks: {
  async jwt({ token, user }) {
      if (user) {
        token._id = user._id?.toString(); // Convert ObjectId to string
        token.isVerified = user.isVerified;
        token.email = user.email;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user._id = token._id;
        session.user.isVerified = token.isVerified;
        session.user.email = token.email;
      }
      return session;
    },
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: '/sign-in',
  },
};