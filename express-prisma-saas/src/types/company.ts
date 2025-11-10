export interface InvitationRequest {
  email: string;
  role: 'MANAGER' | 'USER';
}
