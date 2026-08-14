export type Role = 'CREATOR' | 'PURCHASER';

export interface UserProfile {
  id: number;
  username: string;
  fullName: string;
  role: Role;
}
