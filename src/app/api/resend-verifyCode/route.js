import dbConnect from '@/lib/dbConnect';
import UserModel from '@/model/User';
import {z} from 'zod';
import { sendVerificationEmail } from '@/helpers/sendVerificationEmail';

export async function POST(request) {
  await dbConnect();

  try {
    const { email } = await request.json();
    const result = EmailSchema.safeParse({ email });
    if (!result.success) {
        const emailErrors = z.treeifyError(result.error).properties?.email?.errors || [];
        return Response.json(
            {
            success: false,
            message:
                emailErrors?.length > 0
                ? usernameErrors.join(', ')
                : 'Invalid email',
            },
            { status: 400 }
        );
        }
    const {validEmail} = result.data;
    const user = await UserModel.findOne({ email:validEmail });

    if (!user) {
      return Response.json({ success: false, message: 'User not found' }, { status: 404 });
    }

    if (user.isVerified) {
      return Response.json({ success: false, message: 'User already verified' }, { status: 400 });
    }

    const newCode = Math.floor(100000 + Math.random() * 900000).toString();
    user.verifyCode = newCode;
    user.verifyCodeExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendVerificationEmail(user.email, user.name, newCode);

    return Response.json(
      { success: true, message: 'New verification code sent successfully' },
      { status: 200 }
    );

  } catch (error) {
    console.error(error);
    return Response.json({ success: false, message: 'Error resending code' }, { status: 500 });
  }
}
