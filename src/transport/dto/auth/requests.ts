import { z } from "zod";

const email = z.string().trim().toLowerCase().email();

export const authCredentialSchema = z.object({
  email,
  password: z.string().min(8).max(128),
});

export const verifyEmailSchema = z.object({
  email,
  code: z.string().regex(/^\d{6}$/, "Code must be 6 digits"),
});

export const resendVerificationSchema = z.object({ email });

export type AuthCredentialRequest = z.infer<typeof authCredentialSchema>;