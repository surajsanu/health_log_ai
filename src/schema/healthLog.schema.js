import {z} from "zod";

export const HealthLogSchema = z.object({
    date: z.string().refine((date) => !isNaN(Date.parse(date)), { message: "Invalid date format" }),
    bloodPressure: z.object({
        systolic: z.number().min(50).max(250).optional(),
        diastolic: z.number().min(30).max(180).optional(),
    }),
    heartRate: z.number().min(30).max(200),
    sleepHours: z.number().min(0).max(24),
    waterIntake: z.number().min(0).max(100),    
    stepsCount: z.number().min(0).max(100000),
    bloodSugar: z.number().min(50).max(400).optional(),
    notes: z.string().max(1000).optional(),
});



