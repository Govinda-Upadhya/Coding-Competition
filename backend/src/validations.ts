import { z } from "zod";

export const createCompetitionSchema = z
  .object({
    title: z.string().min(3),
    type: z.enum(["DSA", "DEV"]),
    startTime: z.coerce.date(),
    endTime: z.coerce.date(),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: "endTime must be after startTime",
    path: ["endTime"],
  });
export const createRoundSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),

  description: z.string().min(5, "Description must be at least 5 characters"),

  time: z.string().min(1, "Time is required"),

  pictures: z.array(z.string().url()).optional().default([]),

  sampleCodes: z
    .array(
      z.object({
        title: z.string().min(1, "Sample title is required"),
        code: z.string().min(1, "Sample code is required"),
      }),
    )
    .min(1, "At least one sample code is required"),

  tests: z
    .array(
      z.object({
        input: z.string().min(1, "Input is required"),
        output: z.string().min(1, "Output is required"),
      }),
    )
    .min(0, "At least one test case is required"),
});

export const createSampleCodeSchema = z.object({
  title: z.string().min(3),
  code: z.string().min(1),
});
export const createTestSchema = z.object({
  input: z.string().min(1),
  output: z.string().min(1),
});
export const signupValidation = z.object({
  username: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be less than 50 characters"),

  email: z.string().email("Invalid email address"),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100)
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

export const loginValidation = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});
