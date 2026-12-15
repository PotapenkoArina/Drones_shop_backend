import { z } from "zod";

export const authCredentialSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(128),
});

export type AuthCredentialRequest = z.infer<typeof authCredentialSchema>;