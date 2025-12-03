export interface Role {
  id: number;
  name: string;
}

export interface CreateRoleInput {
  name: string;
}

export interface UpdateRoleInput {
  name?: string;
}
