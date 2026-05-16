export type UserRole = 'ADMIN' | 'MEMBER';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';
export interface UserDto {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string | null;
}
