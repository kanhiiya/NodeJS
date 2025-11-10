import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../../utils/prisma';
import { JWTService } from '../../services/auth/jwtService';
import logger from '../../utils/logger';
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";

const registerCompanySchema = z.object({
  company_name: z.string().min(3, 'Company name must be at least 3 chars'),
  admin_email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 chars'),
});

const registerWithInvitationSchema = z.object({
  token: z.string().min(1, 'Token required'),
  password: z.string().min(6, 'Password must be at least 6 chars'),
  name: z.string().min(1, 'Name required'),
});

export class CompanyAuthController {
  async registerCompany(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = registerCompanySchema.safeParse(req.body);

      if (!parsed.success) {
        return res.status(400).json({
          status: 'error',
          message: 'Validation failed',
          errors: parsed.error.issues,
        });
      }

      const { company_name, admin_email, password } = parsed.data;

      // Check if email already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: admin_email },
      });

      if (existingUser) {
        return res.status(400).json({
          status: 'error',
          message: 'Email already registered',
          code: 'EMAIL_EXISTS',
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create temp admin user
      const tempAdmin = await prisma.user.create({
        data: {
          email: admin_email,
          password: hashedPassword,
          name: company_name + ' Admin',
          role: 'COMPANY_ADMIN',
        },
      });

      // Create company slug
      const slug =
        company_name
          .toLowerCase()
          .replace(/\s+/g, '-')
          .replace(/[^a-z0-9-]/g, '') +
        '-' +
        Date.now();

      // Create company/tenant
      const company = await prisma.tenant.create({
        data: {
          name: company_name,
          slug: slug,
          adminId: tempAdmin.id,
        },
      });

      // Update user with company
      const admin = await prisma.user.update({
        where: { id: tempAdmin.id },
        data: { tenantId: company.id },
      });

      // Generate tokens
      const { accessToken, refreshToken } = JWTService.generateTokens(admin.id);

      await prisma.user.update({
        where: { id: admin.id },
        data: { refreshToken },
      });

      logger.info('Company registered', { company: company.id, admin: admin.id });

      return res.status(201).json({
        status: 'success',
        data: {
          company: {
            id: company.id,
            name: company.name,
            slug: company.slug,
          },
          admin: {
            id: admin.id,
            email: admin.email,
            role: admin.role,
          },
          accessToken,
          refreshToken,
        },
      });
    } catch (error: any) {
      logger.error('Company registration error:', error);

      // Handle Prisma errors
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          const target = (error.meta?.target as string[])?.[0] || 'field';
          return res.status(400).json({
            status: 'error',
            message: `${target} already exists`,
            code: 'DUPLICATE_ENTRY',
          });
        }
      }

      res.status(500).json({
        status: 'error',
        message: 'Registration failed',
      });
    }
  }

  async registerWithInvitation(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = registerWithInvitationSchema.safeParse(req.body);

      if (!parsed.success) {
        return res.status(400).json({
          status: 'error',
          message: 'Validation failed',
          errors: parsed.error.issues,
        });
      }

      const { token, password, name } = parsed.data;

      // Find invitation
      const invitation = await prisma.companyInvitation.findUnique({
        where: { token },
        include: { company: true },
      });

      if (!invitation) {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid invitation token',
          code: 'INVALID_TOKEN',
        });
      }

      if (new Date() > invitation.expiresAt) {
        return res.status(400).json({
          status: 'error',
          message: 'Invitation expired',
          code: 'EXPIRED_TOKEN',
        });
      }

      if (invitation.acceptedAt) {
        return res.status(400).json({
          status: 'error',
          message: 'Invitation already used',
          code: 'USED_TOKEN',
        });
      }

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: invitation.email },
      });

      if (existingUser) {
        return res.status(400).json({
          status: 'error',
          message: 'Email already registered',
          code: 'EMAIL_EXISTS',
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const user = await prisma.user.create({
        data: {
          email: invitation.email,
          password: hashedPassword,
          name,
          role: invitation.role,
          tenantId: invitation.companyId,
        },
      });

      // Mark invitation as accepted
      await prisma.companyInvitation.update({
        where: { id: invitation.id },
        data: { acceptedAt: new Date(), acceptedBy: user.id },
      });

      // Generate tokens
      const { accessToken, refreshToken } = JWTService.generateTokens(user.id);

      await prisma.user.update({
        where: { id: user.id },
        data: { refreshToken },
      });

      logger.info('User registered via invitation', {
        user: user.id,
        company: invitation.companyId,
      });

      return res.status(201).json({
        status: 'success',
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            company: invitation.company.name,
          },
          accessToken,
          refreshToken,
        },
      });
    } catch (error: any) {
      logger.error('Invitation registration error:', error);

      // Handle Prisma errors
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          return res.status(400).json({
            status: 'error',
            message: 'Email already exists',
            code: 'EMAIL_EXISTS',
          });
        }
      }

      res.status(500).json({
        status: 'error',
        message: 'Registration failed',
      });
    }
  }
}

export const companyAuthController = new CompanyAuthController();
