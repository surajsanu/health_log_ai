import mongoose from "mongoose";

const HealthLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        index: true,
    },
    date: {
        type: Date,
        required: true,
        index: true,
    },
    bloodPressure: {
        systolic: { type: Number, required: true },
        diastolic: { type: Number, required: true },
        required: false,
    },
    heartRate: {
        type: Number,
        required: true,
    },
    sleepHours: {
        type: Number,
        required: true,
    },
    waterIntake: {
        type: Number,
        required: true,
    },
    stepsCount: {
        type: Number,
        required: true,
    },
    bloodSugar: {
        type: Number,
        required: false,
    },
    notes: {
        type: String,
        required: false,
    },
},{timestamps:true});

const HealthLogModel = mongoose.models.HealthLog || mongoose.model("HealthLog", HealthLogSchema);

export default HealthLogModel;
