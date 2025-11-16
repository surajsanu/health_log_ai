import dbConnect from '@/lib/dbConnect';
import UserModel from '@/model/User.model';
import bcrypt from 'bcryptjs';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]/options';
import {z} from 'zod';

export async function PATCH(request){
  await dbConnect();

  const session = await getServerSession(authOptions);
  const user = session?.user ;
  if (!session || !session.user) {
    return Response.json(
      { success: false, message: 'Not Authenticated' },
      { status: 401 }
    );
  }

  const userId = user._id;

  try {
    const { oldPassword, newPassword } = await request.json();

    const user = await UserModel.findById(userId);
    if (!user) {
      return Response.json(
        { success: false, message: 'User not allowed to edit' },
        { status: 404 }
      );
    }

    //check old password is correct
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return Response.json(
        { success: false, message: 'Incorrect old password' },
        { status: 400 }
      );
    }
    //hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();
    return Response.json({success: true, message: 'Password changed successfully'}, {status: 200});
  } catch (error) {
    console.error('Error changing password:', error);
    return Response.json(
      {
        success: false,
        message: 'Error changing password',
      },
      { status: 500 }
    );
  }

}