export enum AssetStatus {
  AVAILABLE = "AVAILABLE",
  BORROWED = "BORROWED",
  MAINTENANCE = "MAINTENANCE",
  LOST = "LOST",
  BROKEN = "BROKEN",
}

export interface Asset {
  id: number;
  name: string;
  code: string;
  price: number;
  status: AssetStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAssetInput {
  name: string;
  code: string;
  price: number;
  status?: AssetStatus;
}

export interface UpdateAssetInput {
  name?: string;
  code?: string;
  price?: number;
  status?: AssetStatus;
}
