import { z } from 'zod';

export const registerCompanyValidator = z.object({
  company_name: z.string().min(3),
  admin_email: z.string().email(),
  password: z.string().min(6),
});

export const registerWithInvitationValidator = z.object({
  token: z.string(),
  password: z.string().min(6),
  name: z.string(),
});

export const loginValidator = z.object({
  email: z.string().email(),
  password: z.string(),
});
