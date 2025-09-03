export interface LocalGuide {
isAdmin: any;
  id: number;
  name: string;
  photo: string;
  banner: string;
  headline: string;
  aboutMe: string;
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  badges: any;
  categories: { nameOfActivity: string }[];
  languages: { lang: string }[];
  locations: { locationName: string }[];
  medias: { path: string; description: string }[];
  skills: { name: string }[];
  submissionDate?: Date;
  approvalDate?: Date;
  rejectionReason?: string;
  adminNotes?: string;
  isNew?: boolean; // Flag to mark new profiles from SSE
  showNewAnimation?: boolean; // Flag to control animation

  // Pour la modération des commentaires/avis
  comments?: { author: string; text: string }[];
}