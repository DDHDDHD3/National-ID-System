
import { IDCardData, DashboardStats, ScanResult, User } from '../types';
import { STORAGE_KEYS, MOCK_ADMIN_CREDENTIALS } from '../constants';

// Extended Storage Keys
const KEYS = {
    ...STORAGE_KEYS,
    USERS: 'secureid_public_users'
};

// 1. Auto Seed a Sample ID on first run with EXACT requested data
const MOCK_INITIAL_CARD: IDCardData = {
  id: 'seed-12345',
  idNumber: "18953026751",
  fullName: "ABDULLAHI MUSE ISSE",
  dob: "01-01-1999", 
  gender: "M", 
  country: "Somalia",
  address: "Suuqa Xoolaha", 
  issueDate: "06-02-2025",
  expiryDate: "06-02-2035",
  motherName: "HOYADA ABDULLAHI",
  placeOfBirth: "Mogadishu", // Changed to Title Case as per sample request
  rfidTag: "RFID-0001-SS",
  signature: "ABDULLAHI",
  photoUrl: 'https://i.ibb.co/60Vv1qN/somali-id-photo-placeholder.jpg',
  qrValue: "106021102095",
  mrz: "I<SOM18953026751<<<<095118953026751\n9901018M3502066SOM20250206<<<7\nISSE<<ABDULLAHI<MUSE<<<<<<<<<<<<<<<",
  nationality: "Somali",
  emergencyContact: "",
  createdAt: new Date().toISOString(),
  status: 'active'
};

const cleanString = (str: string | undefined): string => {
    if (!str) return '';
    return str.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
};

// Initialize storage if empty
const initStorage = () => {
  let cards: IDCardData[] = [];
  const storedCards = localStorage.getItem(KEYS.ID_CARDS);
  
  if (storedCards) {
    try {
        cards = JSON.parse(storedCards);
    } catch (e) {
        cards = [];
    }
  }

  // Check if seed exists by ID Number (Clean check)
  const seedExists = cards.some(c => cleanString(c.idNumber) === cleanString(MOCK_INITIAL_CARD.idNumber));

  if (!seedExists) {
    cards.push(MOCK_INITIAL_CARD);
    localStorage.setItem(KEYS.ID_CARDS, JSON.stringify(cards));
    console.log("Database Seeded with:", MOCK_INITIAL_CARD.fullName);
  }

  if (!localStorage.getItem(KEYS.SCAN_HISTORY)) {
    localStorage.setItem(KEYS.SCAN_HISTORY, JSON.stringify([]));
  }
  
  if (!localStorage.getItem(KEYS.USERS)) {
    localStorage.setItem(KEYS.USERS, JSON.stringify([]));
  }
};

initStorage();

export const StorageService = {
  // --- Public User Registration ---
  registerUser: (userData: Omit<User, 'id' | 'role' | 'status' | 'createdAt'>): { success: boolean, message: string } => {
      const usersRaw = localStorage.getItem(KEYS.USERS);
      const users: User[] = usersRaw ? JSON.parse(usersRaw) : [];

      if (users.some(u => u.email === userData.email)) {
          return { success: false, message: 'Email already registered' };
      }

      const newUser: User = {
          id: `user-${Date.now()}`,
          ...userData,
          role: 'user',
          status: 'pending', // Requires admin approval strictly? Prompt says "Approve or reject". Let's default to pending.
          createdAt: new Date().toISOString()
      };

      users.push(newUser);
      localStorage.setItem(KEYS.USERS, JSON.stringify(users));
      return { success: true, message: 'Account created successfully! Please login.' };
  },

  updateUser: (updatedUser: User) => {
      const usersRaw = localStorage.getItem(KEYS.USERS);
      const users: User[] = usersRaw ? JSON.parse(usersRaw) : [];
      const index = users.findIndex(u => u.id === updatedUser.id);
      if (index >= 0) {
          users[index] = updatedUser;
          localStorage.setItem(KEYS.USERS, JSON.stringify(users));
          
          // If current session is this user, update it
          const currentUser = StorageService.getCurrentUser();
          if (currentUser && currentUser.id === updatedUser.id) {
              localStorage.setItem(KEYS.AUTH_TOKEN, JSON.stringify(updatedUser));
          }
      }
  },

  getAllUsers: (): User[] => {
      const usersRaw = localStorage.getItem(KEYS.USERS);
      return usersRaw ? JSON.parse(usersRaw) : [];
  },

  // --- Auth Logic (Admin + Public) ---
  login: (username: string, password: string): User | null => {
    // 1. Check Admin Hardcoded
    if (username === MOCK_ADMIN_CREDENTIALS.username && password === MOCK_ADMIN_CREDENTIALS.password) {
      const admin: User = { id: 'admin-1', username, email: 'admin@secureid.com', role: 'admin' };
      localStorage.setItem(KEYS.AUTH_TOKEN, JSON.stringify(admin));
      return admin;
    }

    // 2. Check Public Users
    const users = StorageService.getAllUsers();
    const foundUser = users.find(u => (u.email === username || u.username === username) && u.password === password);
    
    if (foundUser) {
        localStorage.setItem(KEYS.AUTH_TOKEN, JSON.stringify(foundUser));
        return foundUser;
    }

    return null;
  },

  logout: () => {
    localStorage.removeItem(KEYS.AUTH_TOKEN);
  },

  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(KEYS.AUTH_TOKEN);
    return data ? JSON.parse(data) : null;
  },

  // --- ID Card Management ---
  getAllCards: (): IDCardData[] => {
    const data = localStorage.getItem(KEYS.ID_CARDS);
    return data ? JSON.parse(data) : [];
  },

  saveCard: (card: IDCardData) => {
    const cards = StorageService.getAllCards();
    // Trim whitespace logic handled by cleaner check during find
    // But we should also clean the input card before saving
    const cleanedCard = { ...card, idNumber: card.idNumber.trim() };

    const existingIndex = cards.findIndex(c => cleanString(c.idNumber) === cleanString(cleanedCard.idNumber));
    
    if (existingIndex >= 0) {
        cards[existingIndex] = { ...cards[existingIndex], ...cleanedCard };
    } else {
        cards.push(cleanedCard);
    }
    localStorage.setItem(KEYS.ID_CARDS, JSON.stringify(cards));
    return true;
  },

  deleteCard: (idNumber: string) => {
    const cards = StorageService.getAllCards();
    const filtered = cards.filter(c => cleanString(c.idNumber) !== cleanString(idNumber));
    localStorage.setItem(KEYS.ID_CARDS, JSON.stringify(filtered));
  },

  // Verify Identity (Used by Public Scan)
  verifyIdentity: (input: string): IDCardData | null => {
    const cards = StorageService.getAllCards();
    const cleanInput = cleanString(input);

    if (!cleanInput) return null;

    return cards.find(c => {
        if (cleanString(c.idNumber) === cleanInput) return true;
        if (c.qrValue && cleanString(c.qrValue) === cleanInput) return true;
        if (c.mrz && cleanString(c.mrz).includes(cleanInput)) return true;
        return false;
    }) || null;
  },

  getCardByIDNumber: (idNumber: string): IDCardData | undefined => {
    return StorageService.verifyIdentity(idNumber) || undefined;
  },

  // --- Stats ---
  getStats: (): DashboardStats => {
    const cards = StorageService.getAllCards();
    const users = StorageService.getAllUsers();
    const scans = localStorage.getItem(KEYS.SCAN_HISTORY);
    const scanCount = scans ? JSON.parse(scans).length : 0;

    return {
      totalUsers: cards.length,
      activeIDs: cards.filter(c => c.status === 'active').length,
      scannedHistory: scanCount,
      recentVerifications: cards.slice(-5).reverse(),
      totalRegisteredUsers: users.length
    };
  },

  logScan: (result: ScanResult) => {
    const raw = localStorage.getItem(KEYS.SCAN_HISTORY);
    const history = raw ? JSON.parse(raw) : [];
    history.push({ ...result, timestamp: new Date().toISOString() });
    localStorage.setItem(KEYS.SCAN_HISTORY, JSON.stringify(history));
  }
};
