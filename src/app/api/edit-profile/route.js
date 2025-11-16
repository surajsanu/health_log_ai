import dbConnect from '@/lib/dbConnect';
import UserModel from '@/model/User.model';
import { email, z } from 'zod';
import {birthdaySchema, phoneSchema, getAge} from '@/schema/signUp.schema';


const EditUserSchema = z.object({
  email: z.email(),
  name: z.string().min(2, "Name must be at least 2 characters").max(100, "Name must be at most 100 characters").required("Name is required"),
  birthDate: birthdaySchema,
  gender: z.enum(["male", "female", "other"], {required_error: "Gender is required",invalid_type_error: "Invalid gender"}),
  phoneNumber: phoneSchema,
  relativeContact: phoneSchema.optional(),
  height: z.number().min(30, "Height must be at least 30 cm").max(300, "Height must be at most 300 cm").optional(),
  weight: z.number().min(2, "Weight must be at least 2 kg").max(500, "Weight must be at most 500 kg").optional(),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'high']).optional(),
  medicalConditions: z.array(z.string()).optional(),
});

export async function PATCH(request) {
  await dbConnect();

  try {
    const body = await request.json();

    // Validate input
    const result = EditUserSchema.safeParse(body);
    if (!result.success) { 
        const editUserErrors = z.treeifyError(result.error) || [];
        return Response.json(
            {
            success: false,
            message:
                editUserErrors?.length > 0
                ? editUserErrors.join(', ')
                : 'Invalid parameters',
            },
            { status: 400 }
        );
    }

    const { emaill,name, birthdate, gender, phoneNumber,relativeContact, height, weight, activityLevel, medicalConditions } = result.data;

    // Retrieve user
    const user = await UserModel.findOne({email});

    if (!user) {
      return Response.json(
        { success: false, message: 'User not allowed to edit' },
        { status: 404 }
      );
    }

    // **FIELDS YOU ARE ALLOWED TO UPDATE**
    if (name) user.name = name;
    if (birthdate) user.birthdate = birthdate;
    if (gender) user.gender = gender;
    if (phoneNumber) user.phoneNumber = phoneNumber;
    if (relativeContact) user.relativeContact = relativeContact;
    if (height) user.height = height;
    if (weight) user.weight = weight;
    if (activityLevel) user.activityLevel = activityLevel;
    if (medicalConditions) user.medicalConditions = medicalConditions;

    await user.save();

    return Response.json(
      {
        success: true,
        message: 'User details updated successfully',
        user: {
            name: user.name,
            email: user.email,
            birthdate: user.birthdate,
            gender: user.gender,
            phoneNumber: user.phoneNumber,
            relativeContact: user.relativeContact,
            height: user.height,
            weight: user.weight,
            activityLevel: user.activityLevel,
            medicalConditions: user.medicalConditions,
            age: getAge(user.birthdate),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error editing user:', error);
    return Response.json(
      {
        success: false,
        message: 'Error editing user',
      },
      { status: 500 }
    );
  }
}