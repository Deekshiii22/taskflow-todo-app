export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
  defaultInitialized: boolean;
  createdAt: Date;
  updatedAt: Date;
}
