export interface UserRole {
  id: number;
  userId: number;
  roleId: number;
  assignedAt: Date;
}

export interface CreateUserRoleInput {
  userId: number;
  roleId: number;
}

export interface UpdateUserRoleInput {
  // Biasanya tidak ada update, tapi jika perlu
}
