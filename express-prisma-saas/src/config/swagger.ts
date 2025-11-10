export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'SaaS Platform API',
    version: '2.0.0',
    description: 'Production-ready multi-company SaaS platform with authentication, multi-tenancy, and enterprise features',
    contact: {
      name: 'API Support',
      email: 'support@saasplatform.com',
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT',
    },
  },
  servers: [
    {
      url: 'http://localhost:3000/api',
      description: 'Development server',
    },
    {
      url: 'https://api.saasplatform.com/api',
      description: 'Production server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT authentication token',
      },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          email: { type: 'string', format: 'email' },
          name: { type: 'string', nullable: true },
          role: { type: 'string', enum: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'USER'] },
          isActive: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Company: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          slug: { type: 'string' },
          domain: { type: 'string', nullable: true },
          isActive: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Post: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          title: { type: 'string' },
          content: { type: 'string' },
          published: { type: 'boolean' },
          authorId: { type: 'string', format: 'uuid' },
          tenantId: { type: 'string', format: 'uuid' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
          author: { $ref: '#/components/schemas/User' },
        },
      },
      Invitation: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          email: { type: 'string', format: 'email' },
          role: { type: 'string', enum: ['MANAGER', 'USER'] },
          token: { type: 'string' },
          expiresAt: { type: 'string', format: 'date-time' },
          acceptedAt: { type: 'string', format: 'date-time', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      ApiKey: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          key: { type: 'string' },
          secret: { type: 'string' },
          rateLimit: { type: 'integer' },
          isActive: { type: 'boolean' },
          lastUsedAt: { type: 'string', format: 'date-time', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          expiresAt: { type: 'string', format: 'date-time', nullable: true },
        },
      },
      AuditLog: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          userId: { type: 'string', format: 'uuid' },
          action: { type: 'string' },
          resource: { type: 'string' },
          resourceId: { type: 'string', nullable: true },
          changes: { type: 'object', nullable: true },
          ipAddress: { type: 'string', nullable: true },
          userAgent: { type: 'string', nullable: true },
          status: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Error: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['error'] },
          message: { type: 'string' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
      Success: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['success'] },
          data: { type: 'object' },
          message: { type: 'string' },
        },
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Health check',
        description: 'Check API and database health status',
        security: [],
        responses: {
          200: {
            description: 'Server is healthy',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    uptime: { type: 'number' },
                    timestamp: { type: 'number' },
                    checks: {
                      type: 'object',
                      properties: {
                        database: { type: 'string', enum: ['healthy', 'unhealthy'] },
                        redis: { type: 'string', enum: ['healthy', 'unhealthy'] },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    // ==================== AUTH ENDPOINTS ====================

    '/auth/register-company': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new company',
        description: 'Create a new company and company admin account',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['company_name', 'admin_email', 'password'],
                properties: {
                  company_name: { type: 'string', example: 'Tech Corp' },
                  admin_email: { type: 'string', format: 'email', example: 'admin@techcorp.com' },
                  password: { type: 'string', format: 'password', minLength: 6, example: 'Admin@123' },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Company created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        company: { $ref: '#/components/schemas/Company' },
                        admin: { $ref: '#/components/schemas/User' },
                        accessToken: { type: 'string' },
                        refreshToken: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          400: {
            description: 'Validation error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
              },
            },
          },
        },
      },
    },

    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'User login',
        description: 'Authenticate user and get tokens',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'admin@techcorp.com' },
                  password: { type: 'string', format: 'password', example: 'Admin@123' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        user: { $ref: '#/components/schemas/User' },
                        accessToken: { type: 'string' },
                        refreshToken: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          401: {
            description: 'Invalid credentials',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
              },
            },
          },
        },
      },
    },

    '/auth/register-with-invitation': {
      post: {
        tags: ['Auth'],
        summary: 'Register with invitation',
        description: 'Accept company invitation and create user account',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['token', 'password', 'name'],
                properties: {
                  token: { type: 'string', description: 'Invitation token' },
                  password: { type: 'string', format: 'password', minLength: 6 },
                  name: { type: 'string', example: 'John Doe' },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'User registered successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        user: { $ref: '#/components/schemas/User' },
                        accessToken: { type: 'string' },
                        refreshToken: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          400: {
            description: 'Invalid invitation',
          },
        },
      },
    },

    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'User logout',
        description: 'Logout user and invalidate refresh token',
        responses: {
          200: {
            description: 'Logged out successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    message: { type: 'string', example: 'Logged out' },
                  },
                },
              },
            },
          },
        },
      },
    },

    '/auth/profile': {
      get: {
        tags: ['Auth'],
        summary: 'Get user profile',
        description: 'Get current authenticated user profile',
        responses: {
          200: {
            description: 'User profile retrieved',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        user: { $ref: '#/components/schemas/User' },
                      },
                    },
                  },
                },
              },
            },
          },
          401: {
            description: 'Unauthorized',
          },
        },
      },
    },

    // ==================== COMPANY ENDPOINTS ====================

    '/company/stats': {
      get: {
        tags: ['Company'],
        summary: 'Get company statistics',
        description: 'Get company user count, post count, and other stats',
        responses: {
          200: {
            description: 'Company stats retrieved',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        users: {
                          type: 'object',
                          properties: {
                            total: { type: 'integer' },
                            active: { type: 'integer' },
                          },
                        },
                        posts: {
                          type: 'object',
                          properties: {
                            total: { type: 'integer' },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    '/company/users': {
      get: {
        tags: ['Company'],
        summary: 'List company users',
        description: 'Get all users in the company',
        parameters: [
          {
            name: 'page',
            in: 'query',
            schema: { type: 'integer', default: 1 },
            description: 'Page number',
          },
          {
            name: 'limit',
            in: 'query',
            schema: { type: 'integer', default: 10 },
            description: 'Items per page',
          },
        ],
        responses: {
          200: {
            description: 'Company users retrieved',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        users: {
                          type: 'array',
                          items: { $ref: '#/components/schemas/User' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    '/company/invitations': {
      post: {
        tags: ['Company'],
        summary: 'Invite user to company',
        description: 'Create invitation for new user (Admin only)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'role'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  role: { type: 'string', enum: ['MANAGER', 'USER'] },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Invitation created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        invitation: { $ref: '#/components/schemas/Invitation' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      get: {
        tags: ['Company'],
        summary: 'List company invitations',
        description: 'Get all pending invitations (Admin only)',
        responses: {
          200: {
            description: 'Invitations retrieved',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        invitations: {
                          type: 'array',
                          items: { $ref: '#/components/schemas/Invitation' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    // ==================== POSTS ENDPOINTS ====================

    '/posts': {
      post: {
        tags: ['Posts'],
        summary: 'Create post',
        description: 'Create a new blog post',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title', 'content'],
                properties: {
                  title: { type: 'string', minLength: 1, maxLength: 200 },
                  content: { type: 'string', minLength: 1 },
                  published: { type: 'boolean', default: false },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Post created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        post: { $ref: '#/components/schemas/Post' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      get: {
        tags: ['Posts'],
        summary: 'List posts',
        description: 'Get all posts with filtering and search',
        parameters: [
          {
            name: 'page',
            in: 'query',
            schema: { type: 'integer', default: 1 },
          },
          {
            name: 'limit',
            in: 'query',
            schema: { type: 'integer', default: 10 },
          },
          {
            name: 'search',
            in: 'query',
            schema: { type: 'string' },
            description: 'Search in title and content',
          },
          {
            name: 'published',
            in: 'query',
            schema: { type: 'string', enum: ['true', 'false'] },
          },
          {
            name: 'sortBy',
            in: 'query',
            schema: { type: 'string', default: 'createdAt', enum: ['createdAt', 'title', 'updatedAt'] },
          },
          {
            name: 'sortOrder',
            in: 'query',
            schema: { type: 'string', default: 'desc', enum: ['asc', 'desc'] },
          },
        ],
        responses: {
          200: {
            description: 'Posts retrieved',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        posts: {
                          type: 'array',
                          items: { $ref: '#/components/schemas/Post' },
                        },
                        pagination: {
                          type: 'object',
                          properties: {
                            page: { type: 'integer' },
                            limit: { type: 'integer' },
                            total: { type: 'integer' },
                            totalPages: { type: 'integer' },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    '/posts/{id}': {
      get: {
        tags: ['Posts'],
        summary: 'Get single post',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        responses: {
          200: {
            description: 'Post retrieved',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        post: { $ref: '#/components/schemas/Post' },
                      },
                    },
                  },
                },
              },
            },
          },
          404: {
            description: 'Post not found',
          },
        },
      },
      patch: {
        tags: ['Posts'],
        summary: 'Update post',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  content: { type: 'string' },
                  published: { type: 'boolean' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Post updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        post: { $ref: '#/components/schemas/Post' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      delete: {
        tags: ['Posts'],
        summary: 'Delete post',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        responses: {
          200: {
            description: 'Post deleted',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    message: { type: 'string', example: 'Deleted' },
                  },
                },
              },
            },
          },
        },
      },
    },

    '/posts/search': {
      get: {
        tags: ['Posts'],
        summary: 'Search posts',
        description: 'Full-text search on posts',
        parameters: [
          {
            name: 'q',
            in: 'query',
            required: true,
            schema: { type: 'string', minLength: 2 },
            description: 'Search query',
          },
          {
            name: 'limit',
            in: 'query',
            schema: { type: 'integer', default: 10 },
          },
        ],
        responses: {
          200: {
            description: 'Search results',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        posts: {
                          type: 'array',
                          items: { $ref: '#/components/schemas/Post' },
                        },
                        count: { type: 'integer' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    // ==================== ADMIN ENDPOINTS ====================

    '/admin/companies': {
      get: {
        tags: ['Admin'],
        summary: 'List all companies',
        description: 'Get all companies (Super admin only)',
        responses: {
          200: {
            description: 'Companies retrieved',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        companies: {
                          type: 'array',
                          items: { $ref: '#/components/schemas/Company' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    '/admin/stats': {
      get: {
        tags: ['Admin'],
        summary: 'Get system statistics',
        description: 'Get platform-wide statistics (Super admin only)',
        responses: {
          200: {
            description: 'System stats retrieved',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        companies: { type: 'integer' },
                        users: { type: 'integer' },
                        posts: { type: 'integer' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    '/admin/audit-logs': {
      get: {
        tags: ['Admin'],
        summary: 'Get company audit logs',
        description: 'Get audit logs for current company (Admin only)',
        responses: {
          200: {
            description: 'Audit logs retrieved',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        logs: {
                          type: 'array',
                          items: { $ref: '#/components/schemas/AuditLog' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    '/admin/api-keys': {
      get: {
        tags: ['Admin'],
        summary: 'List API keys',
        description: 'Get all API keys for user',
        responses: {
          200: {
            description: 'API keys retrieved',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        keys: {
                          type: 'array',
                          items: { $ref: '#/components/schemas/ApiKey' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Admin'],
        summary: 'Generate API key',
        description: 'Create new API key',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: { type: 'string', example: 'Production API' },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'API key created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'success' },
                    data: {
                      type: 'object',
                      properties: {
                        key: { $ref: '#/components/schemas/ApiKey' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    '/metrics': {
      get: {
        tags: ['Metrics'],
        summary: 'Prometheus metrics',
        description: 'Get Prometheus-formatted metrics',
        security: [],
        responses: {
          200: {
            description: 'Metrics in Prometheus format',
            content: {
              'text/plain': {
                schema: { type: 'string' },
              },
            },
          },
        },
      },
    },
  },
};
