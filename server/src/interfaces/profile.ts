export interface Profile {
  id: number;
  fullName: string;
  department: string;
  phoneNumber?: string;
  address?: string;
  position?: string;
  userId: number;
}

export interface CreateProfileInput {
  fullName: string;
  department: string;
  phoneNumber?: string;
  address?: string;
  userId: number;
  position?: string;
}

export interface UpdateProfileInput {
  fullName?: string;
  department?: string;
  phoneNumber?: string;
  address?: string;
  position?: string;
}
