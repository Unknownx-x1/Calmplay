export interface UserRecord {
  email: string;
  name: string;
  passwordHash: string;
  streak: number;
  gardenSize: number;
  sessionsCompleted: number;
  currentMood?: string;
}

const STORAGE_KEY = "calmplay_db_accounts";

// Helper to load all accounts
function getAccounts(): Record<string, UserRecord> {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return {};
  try {
    return JSON.parse(data);
  } catch {
    return {};
  }
}

// Helper to save all accounts
function saveAccounts(accounts: Record<string, UserRecord>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
}

// Simple hash simulation for demo security
function simulateHash(password: string): string {
  // A simple deterministic hash (rot13 or base64 mock) for visual representation
  return btoa(password.split("").reverse().join(""));
}

export const db = {
  // Check if account exists
  hasUser: (email: string): boolean => {
    const accounts = getAccounts();
    return !!accounts[email.toLowerCase().trim()];
  },

  // Register a new user
  registerUser: (email: string, password: string, name: string): UserRecord => {
    const normalizedEmail = email.toLowerCase().trim();
    const accounts = getAccounts();

    if (accounts[normalizedEmail]) {
      throw new Error("This email is already registered.");
    }

    const newUser: UserRecord = {
      email: normalizedEmail,
      name: name.trim() || "Calm Traveler",
      passwordHash: simulateHash(password),
      streak: 1, // Start fresh
      gardenSize: 1, // Start with 1 default sprout
      sessionsCompleted: 0,
    };

    accounts[normalizedEmail] = newUser;
    saveAccounts(accounts);
    return newUser;
  },

  // Authenticate user credentials
  authenticateUser: (email: string, password: string): UserRecord => {
    const normalizedEmail = email.toLowerCase().trim();
    const accounts = getAccounts();
    const user = accounts[normalizedEmail];

    if (!user) {
      throw new Error("No account found with this email.");
    }

    const inputHash = simulateHash(password);
    if (user.passwordHash !== inputHash) {
      throw new Error("Incorrect password. Please try again.");
    }

    return user;
  },

  // Update user specific achievements
  saveUserProfile: (email: string, profileData: Partial<UserRecord>): UserRecord => {
    const normalizedEmail = email.toLowerCase().trim();
    const accounts = getAccounts();
    const user = accounts[normalizedEmail];

    if (!user) {
      throw new Error("User record not found to update.");
    }

    const updatedUser = {
      ...user,
      ...profileData,
      // Maintain critical keys
      email: user.email,
      passwordHash: user.passwordHash,
    };

    accounts[normalizedEmail] = updatedUser;
    saveAccounts(accounts);
    return updatedUser;
  }
};
