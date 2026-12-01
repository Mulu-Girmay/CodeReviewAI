export interface AuthenticatedUser {
  id: string;
  role: 'DEVELOPER' | 'ADMINISTRATOR';
  mustChangePassword?: boolean;
}
