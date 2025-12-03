export enum FineType {
  LATE = "LATE",
  DAMAGE = "DAMAGE",
  LOSS = "LOSS",
}

export enum FineStatus {
  ESTIMATING = "ESTIMATING",
  UNPAID = "UNPAID",
  PAID = "PAID",
  WAIVED = "WAIVED",
}

export interface Fine {
  id: number;
  loanId: number;
  amount: number;
  type: FineType;
  status: FineStatus;
  description?: string;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateFineInput {
  loanId: number;
  amount: number;
  type: FineType;
  description?: string;
}

export interface UpdateFineInput {
  amount?: number;
  type?: FineType;
  status?: FineStatus;
  description?: string;
  paidAt?: Date;
}
