export enum LoanStatus {
  ONGOING = "ONGOING",
  RETURNED = "RETURNED",
  OVERDUE = "OVERDUE",
  ISSUE = "ISSUE",
}

export interface Loan {
  id: number;
  userId: number;
  assetId: number;
  borrowDate: Date;
  dueDate: Date;
  returnDate?: Date;
  status: LoanStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateLoanInput {
  userId: number;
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
