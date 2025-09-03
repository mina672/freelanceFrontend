export interface Media {
  path: string;
  description?: string;
}

export interface Profile {
  id: number;
  name: string;
  headline: string;
  aboutMe: string;
  photo: string;
  banner: string;
  submissionDate: string;
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvalDate?: string;
  rejectionReason?: string;
  adminNotes?: string;
  isNew?: boolean;
  showNewAnimation?: boolean;
  location?: string;
  categories?: string[];
  languages?: string[];
  skills?: string[];
  medias?: Media[];
}

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  show: boolean;
}