import dbConnect from '@/lib/dbConnect';
import UserModel from '@/model/User.model';
import {z} from 'zod';

const EmailSchema = z.object({
  email: z.email(),
});
export async function POST(request) {
  // Connect to the database
  console.log("Verify Code API called");
  await dbConnect();

  try {
    const { email, code } = await request.json();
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
    const user = await UserModel.findOne({validEmail});

    if (!user) {
      return Response.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    // Check if the code is correct and not expired
    const isCodeValid = user.verifyCode === code;
    const isCodeNotExpired = new Date(user.verifyCodeExpiry) > new Date();

    if (isCodeValid && isCodeNotExpired) {
      // Update the user's verification status
      user.isVerified = true;
      await user.save();

      return Response.json(
        { success: true, message: 'Account verified successfully' },
        { status: 200 }
      );
    } else if (!isCodeNotExpired) {
      // Code has expired
      return Response.json(
        {
          success: false,
          message:
            'Verification code has expired. Please click below to get a new code.',
        },
        { status: 400 }
      );
    } else {
      // Code is incorrect
      return Response.json(
        { success: false, message: 'Incorrect verification code' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error verifying user:', error);
    return Response.json(
      { success: false, message: 'Error verifying user' },
      { status: 500 }
    );
  }
}