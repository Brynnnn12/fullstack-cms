export interface UpdateUser {
  fullName?: string;
  phoneNumber?: string;
  address?: string;
  department?: string;
  position?: string;
}

export interface UserProfile {
  fullName: string;
  department: string;
  phoneNumber: string;
  position: string;
  address: string;
}

export interface UserData {
  fullName?: string;
  phoneNumber?: string;
  position?: string;
  department?: string;
  address?: string;
  email?: string;
}
