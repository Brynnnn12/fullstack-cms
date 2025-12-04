export type LoanStatus = "ONGOING" | "RETURNED" | "OVERDUE" | "ISSUE";

export interface Loan {
  id: number;
  borrowDate: Date;
  dueDate: Date;
  returnDate?: Date;
  status: LoanStatus;
  notes?: string;
  asset: {
    name: string;
    code: string;
  };
  user: {
    email: string;
    profile: {
      fullName: string;
    };
  };
}

export interface CreateLoanInput {
  assetId: number;
  borrowDate?: Date;
  dueDate: Date;
  notes?: string;
}

export interface UpdateLoanInput {
  returnDate?: Date;
  status?: LoanStatus;
  notes?: string;
}

export interface LoanQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: LoanStatus;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
