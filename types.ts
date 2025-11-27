
export interface User {
  id: string;
  username: string; // Used as email for public users
  email: string;
  role: 'admin' | 'user';
  // New fields for public users
  fullName?: string;
  phone?: string;
  password?: string; // In real app, verify hash. Here stored for simulation.
  linkedIdNumber?: string; // If admin assigns an ID to this user
  status?: 'pending' | 'approved' | 'rejected';
  createdAt?: string;
}

export interface IDCardData {
  id: string; // Unique DB ID
  fullName: string;
  idNumber: string;
  dob: string;
  gender: 'M' | 'F' | 'X';
  address: string;
  country: string;
  issueDate: string;
  expiryDate: string;
  photoUrl: string; // Base64 or URL
  nationality: string;
  emergencyContact: string;
  createdAt: string;
  status: 'active' | 'expired' | 'revoked';
  // Verification logic fields
  qrValue?: string;
  mrz?: string;
  signature?: string;
  // New fields requested
  motherName?: string;
  placeOfBirth?: string;
  rfidTag?: string;
}

export interface ScanResult {
  extractedData: Partial<IDCardData>;
  matchStatus: 'matched' | 'mismatch' | 'not_found';
  confidence: number;
  mismatches?: string[];
  timestamp?: string;
}

export interface DashboardStats {
  totalUsers: number; // IDs
  activeIDs: number;
  scannedHistory: number;
  recentVerifications: IDCardData[];
  totalRegisteredUsers: number; // Public accounts
}
