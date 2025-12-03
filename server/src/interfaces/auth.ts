export interface LoginResult {
  token: string;
  user: {
    email: string;
    roles: string[];
  };
}

export interface UserProfileResult {
  email: string;
  roles: string[];
  profile: {
    fullName: string;
    department: string;
    phoneNumber?: string;
    address?: string;
  } | null;
}
