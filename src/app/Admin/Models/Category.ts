// interfaces/category.interface.ts

export interface Category {
  id: number;
  name: string;
  icon: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  slug: string;
  color?: string;
  sortOrder: number;
}

export interface CategoryCreate {
  name: string;
  icon: string;
  description: string;
  color?: string;
  isActive?: boolean;
}

export interface CategoryUpdate {
  name?: string;
  icon?: string;
  description?: string;
  color?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export interface CategoryFilter {
  isActive?: boolean;
  search?: string;
  sortBy?: 'name' | 'createdAt' | 'sortOrder';
  sortOrder?: 'asc' | 'desc';
}