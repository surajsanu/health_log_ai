import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: [true, 'Email must be unique'],
        match: [/.+\@.+\..+/, 'Please use a valid email address'],
    },
    password: {
        type: String,
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    birthDate: {
        type: Date,
        required: true,
    },
    gender: {
        type: String,
        enum: ['male', 'female', 'other'],
        required: true,
    },
    phoneNumber: {
        type: String,
        required: true,
    },
    relativeContact: {
        type: String,
    },
    height: {
        type: Number, // in centimeters
    },
    weight: {
        type: Number, // in kilograms   
    },
    activityLevel: {
        type: String,
        enum: ['sedentary', 'light', 'moderate', 'high'],
    },
    medicalConditions: [{ type: String }],
    verifyCode: {
        type: String,
        required: [true, 'Verify Code is required'],
    },
    verifyCodeExpiry: {
        type: Date,
        required: [true, 'Verify Code Expiry is required'],
    },
    isVerified: {
        type: Boolean,
        default: false,
    },
    
},{ timestamps:true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});

UserSchema.virtual("age").get(function () {
  const diff = Date.now() - this.birthDate.getTime();
  return new Date(diff).getUTCFullYear() - 1970;
});

UserSchema.virtual('isSenior').get(function () {
  return this.age >= 60;
});

const UserModel = (mongoose.models.User) || (mongoose.model("User", UserSchema));

export default UserModel;