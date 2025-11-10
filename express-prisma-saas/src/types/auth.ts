export interface LoginRequest {
  email: string;
  password: string;
}

export interface JWTPayload {
  userId: string;
  iat: number;
  exp: number;
}
