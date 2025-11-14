import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
    },
    password: {
        type: String,
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    birthdate: {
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