/**
 * Local Database using JSON file via API
 * Simulates Firebase-like API
 */

// API URL
const API_URL = 'http://localhost:3001/api';

// Types
export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  photoURL: string;
  displayName: string;
  role: 'user' | 'admin';
  isBanned: boolean;
  balance: number; // User's balance
  purchasedProducts: string[];
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  shortDescription: string;
  description: string;
  status: 'safe' | 'updating' | 'risky' | 'detected';
  prices: {
    daily: number;
    weekly: number;
    monthly: number;
    yearly: number;
    lifetime: number;
  };
  freeOptions?: {
    daily?: boolean;
    weekly?: boolean;
    monthly?: boolean;
    yearly?: boolean;
    lifetime?: boolean;
  };
  features: string[];
  images: string[];
  videoUrl?: string;
  createdAt: string;
}

export interface License {
  id: string;
  userId: string;
  userEmail: string;
  productId: string;
  productName: string;
  key: string;
  type: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'lifetime';
  createdAt: string;
  expiresAt: string;
  status: 'active' | 'expired';
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Ticket {
  id: string;
  userId: string;
  userName: string;
  subject: string;
  status: 'open' | 'answered' | 'closed';
  createdAt: string;
  lastMessageAt: string;
}

export interface TicketMessage {
  id: string;
  ticketId: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}

export interface Giveaway {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  prizeType: 'product' | 'balance' | 'both';
  productId?: string;
  productName?: string;
  licenseDuration?: number; // Days for license (if product prize)
  balanceAmount?: number;
  price: number; // 0 = free
  isFree: boolean;
  isActive: boolean;
  maxWinners: number; // How many users can win (default 1)
  startDate: string;
  endDate: string;
  participants: string[]; // user IDs
  winners: Array<{ userId: string; userName: string }>; // Multiple winners
  isCompleted: boolean;
  createdAt: string;
}

export interface Case {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  price: number; // 0 = free
  isFree: boolean;
  isActive: boolean;
  items: CaseItem[];
  createdAt: string;
}

export interface CaseItem {
  id: string;
  type: 'product' | 'balance';
  productId?: string;
  productName?: string;
  licenseDuration?: number; // Days for license (if product)
  balanceAmount?: number;
  imageUrl: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  chance: number; // percentage
}

export interface CaseOpening {
  id: string;
  caseId: string;
  caseName: string;
  userId: string;
  userName: string;
  wonItem: CaseItem;
  createdAt: string;
}

export interface ApiKey {
  id: string;
  key: string;
  productId: string;
  productName: string;
  hwid?: string;
  expiresAt: string;
  status: 'active' | 'expired';
  userId: string;
  userName: string;
  createdAt: string;
  isBanned?: boolean;
  banReason?: string;
}

export interface Settings {
  siteName: string;
  accentColor: string;
  licenseMask: string;
  logoUrl?: string;
  discordUrl?: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  heroTitleEn?: string;
  heroTitleTr?: string;
  heroSubtitleEn?: string;
  heroSubtitleTr?: string;
  primaryColor?: string;
  secondaryColor?: string;
  backgroundColor?: string;
  cardColor?: string;
  // Payment Settings
  paymentProvider?: 'paytr' | 'none';
  paytrMerchantId?: string;
  paytrMerchantKey?: string;
  paytrMerchantSalt?: string;
  // API Settings
  apiSecretKey?: string;
  apiMethod?: 'GET' | 'POST';
  bannedHwids?: string[];
  bannedKeys?: string[];
}

interface Database {
  users: User[];
  products: Product[];
  licenses: License[];
  reviews: Review[];
  tickets: Ticket[];
  ticketMessages: TicketMessage[];
  giveaways: Giveaway[];
  cases: Case[];
  caseOpenings: CaseOpening[];
  apiKeys: ApiKey[];
  settings: Settings;
}

// Initialize database
const DB_KEY = 'localdb';
const USE_API = true; // JSON file kullan

// Cache for synchronous access
let dbCache: Database | null = null;
let dbPromise: Promise<Database> | null = null;

async function getDBAsync(): Promise<Database> {
  if (USE_API) {
    // API'den JSON dosyasını oku
    try {
      const response = await fetch(`${API_URL}/database`);
      const result = await response.json();
      if (result.success) {
        dbCache = result.data;
        // localStorage'a da yedek olarak kaydet
        localStorage.setItem(DB_KEY, JSON.stringify(result.data));
        return result.data;
      }
    } catch (error) {
      console.error('API error, falling back to localStorage:', error);
    }
  }
  
  // Fallback: localStorage kullan
  const data = localStorage.getItem(DB_KEY);
  if (data) {
    try {
      const db = JSON.parse(data);
      
      // Migration: Add missing arrays if they don't exist
      if (!db.giveaways) {
        db.giveaways = [];
      }
      if (!db.cases) {
        db.cases = [];
      }
      if (!db.caseOpenings) {
        db.caseOpenings = [];
      }
      if (!db.apiKeys) {
        db.apiKeys = [];
      }
      
      // Migration: Add banned lists if they don't exist
      if (!db.settings.bannedHwids) {
        db.settings.bannedHwids = [];
      }
      if (!db.settings.bannedKeys) {
        db.settings.bannedKeys = [];
      }
      
      // Migration: Convert old giveaway format to new format with multiple winners
      if (db.giveaways && db.giveaways.length > 0) {
        db.giveaways = db.giveaways.map((g: any) => {
          // If old format with winnerId/winnerName, convert to new format
          if (g.winnerId && !g.winners) {
            return {
              ...g,
              winners: [{ userId: g.winnerId, userName: g.winnerName || 'Unknown' }],
              maxWinners: g.maxWinners || 1,
              winnerId: undefined,
              winnerName: undefined
            };
          }
          // Ensure maxWinners exists
          if (!g.maxWinners) {
            g.maxWinners = 1;
          }
          // Ensure winners array exists
          if (!g.winners) {
            g.winners = [];
          }
          return g;
        });
      }
      
      // Save migrated data
      saveDBSync(db);
      dbCache = db;
      return db;
    } catch (error) {
      console.error('Error parsing database, resetting...', error);
      localStorage.removeItem(DB_KEY);
    }
  }
  
  // Initialize with default data
  const defaultDB: Database = {
    users: [
      {
        id: 'admin-1',
        username: 'admin',
        email: 'admin@gmail.com',
        password: 'admin123', // In production, this should be hashed
        photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
        displayName: 'Admin',
        role: 'admin',
        isBanned: false,
        balance: 0,
        purchasedProducts: [],
        createdAt: new Date().toISOString()
      }
    ],
    products: [],
    licenses: [],
    reviews: [],
    tickets: [],
    ticketMessages: [],
    giveaways: [],
    cases: [],
    caseOpenings: [],
    apiKeys: [],
    settings: {
      siteName: 'BANGER.RIP',
      accentColor: '#818cf8',
      licenseMask: 'BANGER-XXXX-XXXX-RIP',
      logoUrl: '',
      discordUrl: '',
      metaTitle: 'BANGER.RIP - Premium Gaming Software',
      metaDescription: 'Premium gaming software with unmatched security and performance.',
      metaKeywords: 'gaming, software, cheats, hacks, premium',
      heroTitleEn: 'Dominate the Game with Banger.rip',
      heroTitleTr: 'Banger.rip ile Oyuna Hükmet',
      heroSubtitleEn: 'Premium gaming software with unmatched security and performance.',
      heroSubtitleTr: 'Eşsiz güvenlik ve performansla üst düzey oyun yazılımları.',
      primaryColor: '#818cf8',
      secondaryColor: '#6366f1',
      backgroundColor: '#0c0d0f',
      cardColor: '#14161a',
      paymentProvider: 'none',
      paytrMerchantId: '',
      paytrMerchantKey: '',
      paytrMerchantSalt: '',
      apiSecretKey: '123456',
      apiMethod: 'GET',
      bannedHwids: [],
      bannedKeys: []
    }
  };
  
  await saveDB(defaultDB);
  dbCache = defaultDB;
  return defaultDB;
}

// Synchronous wrapper - uses cache
function getDB(): Database {
  if (dbCache) {
    return dbCache;
  }
  
  // İlk yüklemede cache yoksa, localStorage'dan yükle
  const data = localStorage.getItem(DB_KEY);
  if (data) {
    try {
      dbCache = JSON.parse(data);
      return dbCache!;
    } catch (error) {
      console.error('Error parsing cached database:', error);
    }
  }
  
  // Hiçbir şey yoksa default DB döndür ve async yükle
  const defaultDB: Database = {
    users: [],
    products: [],
    licenses: [],
    reviews: [],
    tickets: [],
    ticketMessages: [],
    giveaways: [],
    cases: [],
    caseOpenings: [],
    apiKeys: [],
    settings: {
      siteName: 'License Store',
      paymentProvider: 'none',
      apiSecretKey: '123456',
      apiMethod: 'GET',
      bannedHwids: [],
      bannedKeys: []
    } as Settings
  };
  
  dbCache = defaultDB;
  
  // Async olarak gerçek DB'yi yükle
  getDBAsync().then(db => {
    dbCache = db;
  });
  
  return defaultDB;
}

// Initialize on load
if (typeof window !== 'undefined') {
  getDBAsync().catch(console.error);
}

async function saveDB(db: Database): Promise<void> {
  // Cache'i güncelle
  dbCache = db;
  
  if (USE_API) {
    // API'ye JSON dosyasını kaydet
    try {
      const response = await fetch(`${API_URL}/database`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(db)
      });
      const result = await response.json();
      if (result.success) {
        // Başarılı, localStorage'a da yedek olarak kaydet
        localStorage.setItem(DB_KEY, JSON.stringify(db));
        return;
      }
    } catch (error) {
      console.error('API save error, saving to localStorage only:', error);
    }
  }
  
  // Fallback: localStorage'a kaydet
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

// Synchronous wrapper for saveDB - queues saves
let saveQueue: Database | null = null;
let saveTimeout: NodeJS.Timeout | null = null;

function saveDBSync(db: Database): void {
  // Cache'i hemen güncelle
  dbCache = db;
  localStorage.setItem(DB_KEY, JSON.stringify(db));
  
  // API'ye kaydetmeyi queue'ya ekle (debounce)
  saveQueue = db;
  
  if (saveTimeout) {
    clearTimeout(saveTimeout);
  }
  
  saveTimeout = setTimeout(() => {
    if (saveQueue && USE_API) {
      const dbToSave = saveQueue;
      saveQueue = null;
      
      fetch(`${API_URL}/database`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dbToSave)
      })
      .then(response => response.json())
      .then(result => {
        if (result.success) {
          console.log('Database saved to JSON file');
        }
      })
      .catch(error => {
        console.error('Failed to save to JSON file:', error);
      });
    }
  }, 500); // 500ms debounce
}

// Auth State Management
let currentUser: User | null = null;
let authListeners: ((user: User | null) => void)[] = [];

export function getCurrentUser(): User | null {
  const sessionUser = sessionStorage.getItem('currentUser');
  if (sessionUser) {
    currentUser = JSON.parse(sessionUser);
  }
  return currentUser;
}

export function onAuthStateChanged(callback: (user: User | null) => void): () => void {
  authListeners.push(callback);
  callback(getCurrentUser());
  return () => {
    authListeners = authListeners.filter(l => l !== callback);
  };
}

function notifyAuthListeners(user: User | null): void {
  authListeners.forEach(listener => listener(user));
}

// Auth Functions
export async function signUp(username: string, email: string, password: string): Promise<User> {
  if (!email.endsWith('@gmail.com')) {
    throw new Error('Email must be a Gmail address (@gmail.com)');
  }
  
  const db = await getDBAsync();
  
  // Check if user already exists
  const existingUser = db.users.find(u => u.email === email || u.username === username);
  if (existingUser) {
    throw new Error('User with this email or username already exists');
  }
  
  const newUser: User = {
    id: `user-${Date.now()}`,
    username,
    email,
    password, // In production, hash this
    photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
    displayName: username,
    role: 'user',
    isBanned: false,
    balance: 0, // Start with 0 balance
    purchasedProducts: [],
    createdAt: new Date().toISOString()
  };
  
  db.users.push(newUser);
  saveDBSync(db);
  
  return newUser;
}

export async function signIn(usernameOrEmail: string, password: string): Promise<User> {
  const db = getDB();
  
  const user = db.users.find(u => 
    (u.username === usernameOrEmail || u.email === usernameOrEmail) && 
    u.password === password
  );
  
  if (!user) {
    throw new Error('Invalid username/email or password');
  }
  
  if (user.isBanned) {
    throw new Error('This account has been banned');
  }
  
  currentUser = user;
  sessionStorage.setItem('currentUser', JSON.stringify(user));
  notifyAuthListeners(user);
  
  return user;
}

export async function signOut(): Promise<void> {
  currentUser = null;
  sessionStorage.removeItem('currentUser');
  notifyAuthListeners(null);
}

// Database Operations
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function serverTimestamp(): string {
  return new Date().toISOString();
}

// Products
export function getProducts(): Product[] {
  const db = getDB();
  return db.products;
}

export function addProduct(product: Omit<Product, 'id' | 'createdAt'>): Product {
  const db = getDB();
  const newProduct: Product = {
    ...product,
    id: generateId(),
    createdAt: serverTimestamp()
  };
  db.products.push(newProduct);
  saveDBSync(db);
  return newProduct;
}

export function updateProduct(id: string, updates: Partial<Product>): void {
  const db = getDB();
  const index = db.products.findIndex(p => p.id === id);
  if (index !== -1) {
    db.products[index] = { ...db.products[index], ...updates };
    saveDBSync(db);
  }
}

export function deleteProduct(id: string): void {
  const db = getDB();
  db.products = db.products.filter(p => p.id !== id);
  saveDBSync(db);
}

// Licenses
export function getLicenses(userId?: string): License[] {
  const db = getDB();
  if (userId) {
    return db.licenses.filter(l => l.userId === userId);
  }
  return db.licenses;
}

export function addLicense(license: Omit<License, 'id' | 'createdAt'>): License {
  const db = getDB();
  const newLicense: License = {
    ...license,
    id: generateId(),
    createdAt: serverTimestamp()
  };
  db.licenses.push(newLicense);
  
  // Update user's purchased products
  const userIndex = db.users.findIndex(u => u.id === license.userId);
  if (userIndex !== -1 && !db.users[userIndex].purchasedProducts.includes(license.productId)) {
    db.users[userIndex].purchasedProducts.push(license.productId);
  }
  
  saveDBSync(db);
  return newLicense;
}

export function deleteLicense(id: string): void {
  const db = getDB();
  
  // Find the license to get its key
  const license = db.licenses.find(l => l.id === id);
  
  // Delete the license
  db.licenses = db.licenses.filter(l => l.id !== id);
  
  // Also delete associated API key if exists
  if (license) {
    db.apiKeys = db.apiKeys.filter(k => k.key !== license.key);
  }
  
  saveDBSync(db);
}

// Reviews
export function getReviews(productId?: string, status?: string): Review[] {
  const db = getDB();
  let reviews = db.reviews;
  if (productId) {
    reviews = reviews.filter(r => r.productId === productId);
  }
  if (status) {
    reviews = reviews.filter(r => r.status === status);
  }
  return reviews;
}

export function addReview(review: Omit<Review, 'id' | 'createdAt'>): Review {
  const db = getDB();
  const newReview: Review = {
    ...review,
    id: generateId(),
    createdAt: serverTimestamp()
  };
  db.reviews.push(newReview);
  saveDBSync(db);
  return newReview;
}

export function updateReview(id: string, updates: Partial<Review>): void {
  const db = getDB();
  const index = db.reviews.findIndex(r => r.id === id);
  if (index !== -1) {
    db.reviews[index] = { ...db.reviews[index], ...updates };
    saveDBSync(db);
  }
}

export function deleteReview(id: string): void {
  const db = getDB();
  db.reviews = db.reviews.filter(r => r.id !== id);
  saveDBSync(db);
}

// Tickets
export function getTickets(userId?: string): Ticket[] {
  const db = getDB();
  if (userId) {
    return db.tickets.filter(t => t.userId === userId);
  }
  return db.tickets;
}

export function addTicket(ticket: Omit<Ticket, 'id' | 'createdAt' | 'lastMessageAt'>): Ticket {
  const db = getDB();
  const newTicket: Ticket = {
    ...ticket,
    id: generateId(),
    createdAt: serverTimestamp(),
    lastMessageAt: serverTimestamp()
  };
  db.tickets.push(newTicket);
  saveDBSync(db);
  return newTicket;
}

export function updateTicket(id: string, updates: Partial<Ticket>): void {
  const db = getDB();
  const index = db.tickets.findIndex(t => t.id === id);
  if (index !== -1) {
    db.tickets[index] = { ...db.tickets[index], ...updates };
    saveDBSync(db);
  }
}

export function deleteTicket(id: string): void {
  const db = getDB();
  db.tickets = db.tickets.filter(t => t.id !== id);
  db.ticketMessages = db.ticketMessages.filter(m => m.ticketId !== id);
  saveDBSync(db);
}

// Ticket Messages
export function getTicketMessages(ticketId: string): TicketMessage[] {
  const db = getDB();
  return db.ticketMessages.filter(m => m.ticketId === ticketId);
}

export function addTicketMessage(message: Omit<TicketMessage, 'id' | 'createdAt'>): TicketMessage {
  const db = getDB();
  const newMessage: TicketMessage = {
    ...message,
    id: generateId(),
    createdAt: serverTimestamp()
  };
  db.ticketMessages.push(newMessage);
  
  // Update ticket's lastMessageAt
  const ticketIndex = db.tickets.findIndex(t => t.id === message.ticketId);
  if (ticketIndex !== -1) {
    db.tickets[ticketIndex].lastMessageAt = serverTimestamp();
  }
  
  saveDBSync(db);
  return newMessage;
}

// Settings
export function getSettings(): Settings {
  const db = getDB();
  return db.settings;
}

export function updateSettings(updates: Partial<Settings>): void {
  const db = getDB();
  db.settings = { ...db.settings, ...updates };
  saveDBSync(db);
}

// Users (for admin)
export function getUsers(): User[] {
  const db = getDB();
  return db.users;
}

export function updateUser(id: string, updates: Partial<User>): void {
  const db = getDB();
  const index = db.users.findIndex(u => u.id === id);
  if (index !== -1) {
    db.users[index] = { ...db.users[index], ...updates };
    saveDBSync(db);
    
    // Update current user if it's the same - create new object to trigger React re-render
    if (currentUser && currentUser.id === id) {
      currentUser = { ...db.users[index] };
      sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
      notifyAuthListeners(currentUser);
    }
  }
}

export function getUserById(id: string): User | undefined {
  const db = getDB();
  return db.users.find(u => u.id === id);
}

// Check if current user data has changed (for real-time updates)
export function refreshCurrentUser(): void {
  if (currentUser) {
    const db = getDB();
    const updatedUser = db.users.find(u => u.id === currentUser!.id);
    if (updatedUser) {
      // Check if data has changed
      if (JSON.stringify(currentUser) !== JSON.stringify(updatedUser)) {
        currentUser = { ...updatedUser };
        sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
        notifyAuthListeners(currentUser);
      }
    }
  }
}

export function deleteUser(id: string): void {
  const db = getDB();
  db.users = db.users.filter(u => u.id !== id);
  
  // Also delete user's licenses
  db.licenses = db.licenses.filter(l => l.userId !== id);
  
  // Also delete user's reviews
  db.reviews = db.reviews.filter(r => r.userId !== id);
  
  // Also delete user's tickets and messages
  const userTicketIds = db.tickets.filter(t => t.userId === id).map(t => t.id);
  db.tickets = db.tickets.filter(t => t.userId !== id);
  db.ticketMessages = db.ticketMessages.filter(m => !userTicketIds.includes(m.ticketId));
  
  saveDBSync(db);
}

// Subscribe to changes (simulated)
type Unsubscribe = () => void;

export function subscribeToProducts(callback: (products: Product[]) => void): Unsubscribe {
  callback(getProducts());
  
  const interval = setInterval(() => {
    callback(getProducts());
  }, 1000);
  
  return () => clearInterval(interval);
}

export function subscribeToReviews(productId: string, callback: (reviews: Review[]) => void): Unsubscribe {
  callback(getReviews(productId, 'approved'));
  
  const interval = setInterval(() => {
    callback(getReviews(productId, 'approved'));
  }, 1000);
  
  return () => clearInterval(interval);
}

export function subscribeToTickets(userId: string, callback: (tickets: Ticket[]) => void): Unsubscribe {
  callback(getTickets(userId));
  
  const interval = setInterval(() => {
    callback(getTickets(userId));
  }, 1000);
  
  return () => clearInterval(interval);
}

export function subscribeToTicketMessages(ticketId: string, callback: (messages: TicketMessage[]) => void): Unsubscribe {
  callback(getTicketMessages(ticketId));
  
  const interval = setInterval(() => {
    callback(getTicketMessages(ticketId));
  }, 1000);
  
  return () => clearInterval(interval);
}

export function subscribeToSettings(callback: (settings: Settings) => void): Unsubscribe {
  callback(getSettings());
  
  const interval = setInterval(() => {
    callback(getSettings());
  }, 1000);
  
  return () => clearInterval(interval);
}

// Balance Operations
export function getUserBalance(userId: string): number {
  const db = getDB();
  const user = db.users.find(u => u.id === userId);
  return user?.balance || 0;
}

export function addBalance(userId: string, amount: number): void {
  const db = getDB();
  const index = db.users.findIndex(u => u.id === userId);
  if (index !== -1) {
    db.users[index].balance = (db.users[index].balance || 0) + amount;
    saveDBSync(db);
    
    // Update current user if it's the same - create new object to trigger React re-render
    if (currentUser && currentUser.id === userId) {
      currentUser = { ...db.users[index] };
      sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
      notifyAuthListeners(currentUser);
    }
  }
}

export function deductBalance(userId: string, amount: number): boolean {
  const db = getDB();
  const index = db.users.findIndex(u => u.id === userId);
  if (index !== -1) {
    const currentBalance = db.users[index].balance || 0;
    if (currentBalance >= amount) {
      db.users[index].balance = currentBalance - amount;
      saveDBSync(db);
      
      // Update current user if it's the same - create new object to trigger React re-render
      if (currentUser && currentUser.id === userId) {
        currentUser = { ...db.users[index] };
        sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
        notifyAuthListeners(currentUser);
      }
      
      return true;
    }
  }
  return false;
}

export function setBalance(userId: string, amount: number): void {
  const db = getDB();
  const index = db.users.findIndex(u => u.id === userId);
  if (index !== -1) {
    db.users[index].balance = amount;
    saveDBSync(db);
    
    // Update current user if it's the same - create new object to trigger React re-render
    if (currentUser && currentUser.id === userId) {
      currentUser = { ...db.users[index] };
      sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
      notifyAuthListeners(currentUser);
    }
  }
}

// Giveaways
export function getGiveaways(): Giveaway[] {
  const db = getDB();
  return db.giveaways || [];
}

export function addGiveaway(giveaway: Omit<Giveaway, 'id' | 'createdAt' | 'participants' | 'isCompleted' | 'winners'>): Giveaway {
  const db = getDB();
  const newGiveaway: Giveaway = {
    ...giveaway,
    id: generateId(),
    participants: [],
    winners: [],
    isCompleted: false,
    maxWinners: giveaway.maxWinners || 1,
    createdAt: serverTimestamp()
  };
  db.giveaways.push(newGiveaway);
  saveDBSync(db);
  return newGiveaway;
}

export function updateGiveaway(id: string, updates: Partial<Giveaway>): void {
  const db = getDB();
  const index = db.giveaways.findIndex(g => g.id === id);
  if (index !== -1) {
    db.giveaways[index] = { ...db.giveaways[index], ...updates };
    saveDBSync(db);
  }
}

export function deleteGiveaway(id: string): void {
  const db = getDB();
  db.giveaways = db.giveaways.filter(g => g.id !== id);
  saveDBSync(db);
}

export function joinGiveaway(giveawayId: string, userId: string): boolean {
  const db = getDB();
  const index = db.giveaways.findIndex(g => g.id === giveawayId);
  if (index !== -1) {
    const giveaway = db.giveaways[index];
    
    // Check if already joined
    if (giveaway.participants.includes(userId)) {
      return false;
    }
    
    // Check if active and not completed
    if (!giveaway.isActive || giveaway.isCompleted) {
      return false;
    }
    
    // Check if ended
    if (new Date(giveaway.endDate) < new Date()) {
      return false;
    }
    
    giveaway.participants.push(userId);
    saveDBSync(db);
    return true;
  }
  return false;
}

export function drawGiveawayWinner(giveawayId: string): void {
  const db = getDB();
  const index = db.giveaways.findIndex(g => g.id === giveawayId);
  if (index !== -1) {
    const giveaway = db.giveaways[index];
    
    if (giveaway.participants.length === 0) {
      return;
    }
    
    // Determine how many winners to select
    const maxWinners = giveaway.maxWinners || 1;
    const numWinners = Math.min(maxWinners, giveaway.participants.length);
    
    // Select random winners (without duplicates)
    const shuffled = [...giveaway.participants].sort(() => Math.random() - 0.5);
    const winnerIds = shuffled.slice(0, numWinners);
    
    // Clear existing winners array
    const winners: Array<{ userId: string; userName: string }> = [];
    
    // Award prizes to all winners
    for (const winnerId of winnerIds) {
      const winner = db.users.find(u => u.id === winnerId);
      
      if (winner) {
        // Add to winners array
        winners.push({
          userId: winnerId,
          userName: winner.displayName
        });
        
        // Award prize (addLicense and addBalance call saveDB internally)
        if (giveaway.prizeType === 'product' || giveaway.prizeType === 'both') {
          if (giveaway.productId) {
            const product = db.products.find(p => p.id === giveaway.productId);
            if (product) {
              const mask = db.settings.licenseMask || 'BANGER-XXXX-XXXX-RIP';
              const key = mask.replace(/X/g, () => Math.random().toString(36).substring(2, 3).toUpperCase());
              
              // Calculate expiry date based on licenseDuration (default 30 days if not specified)
              const durationDays = giveaway.licenseDuration || 30;
              const expiresAt = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString();
              
              addLicense({
                userId: winnerId,
                userEmail: winner.email,
                productId: giveaway.productId,
                productName: giveaway.productName || product.name,
                key: key,
                type: durationDays >= 9999 ? 'lifetime' : durationDays >= 365 ? 'yearly' : durationDays >= 30 ? 'monthly' : durationDays >= 7 ? 'weekly' : 'daily',
                expiresAt: expiresAt,
                status: 'active'
              });
            }
          }
        }
        
        if (giveaway.prizeType === 'balance' || giveaway.prizeType === 'both') {
          if (giveaway.balanceAmount) {
            addBalance(winnerId, giveaway.balanceAmount);
          }
        }
      }
    }
    
    // Now update giveaway with winners (get fresh DB after addLicense/addBalance)
    const freshDb = getDB();
    const freshIndex = freshDb.giveaways.findIndex(g => g.id === giveawayId);
    if (freshIndex !== -1) {
      freshDb.giveaways[freshIndex].winners = winners;
      freshDb.giveaways[freshIndex].isCompleted = true;
      saveDB(freshDb);
    }
  }
}

// Cases
export function getCases(): Case[] {
  const db = getDB();
  return db.cases || [];
}

export function addCase(caseData: Omit<Case, 'id' | 'createdAt'>): Case {
  const db = getDB();
  const newCase: Case = {
    ...caseData,
    id: generateId(),
    createdAt: serverTimestamp()
  };
  db.cases.push(newCase);
  saveDBSync(db);
  return newCase;
}

export function updateCase(id: string, updates: Partial<Case>): void {
  const db = getDB();
  const index = db.cases.findIndex(c => c.id === id);
  if (index !== -1) {
    db.cases[index] = { ...db.cases[index], ...updates };
    saveDBSync(db);
  }
}

export function deleteCase(id: string): void {
  const db = getDB();
  db.cases = db.cases.filter(c => c.id !== id);
  db.caseOpenings = db.caseOpenings.filter(co => co.caseId !== id);
  saveDBSync(db);
}

export function openCase(caseId: string, userId: string): CaseItem | null {
  const db = getDB();
  const caseData = db.cases.find(c => c.id === caseId);
  
  if (!caseData || !caseData.isActive || caseData.items.length === 0) {
    return null;
  }
  
  // Calculate total chance
  const totalChance = caseData.items.reduce((sum, item) => sum + item.chance, 0);
  
  // Random selection based on chances
  let random = Math.random() * totalChance;
  let selectedItem: CaseItem | null = null;
  
  for (const item of caseData.items) {
    random -= item.chance;
    if (random <= 0) {
      selectedItem = item;
      break;
    }
  }
  
  if (!selectedItem) {
    selectedItem = caseData.items[0];
  }
  
  // Record opening
  const user = db.users.find(u => u.id === userId);
  if (user) {
    const caseOpening = {
      id: generateId(),
      caseId: caseId,
      caseName: caseData.title,
      userId: userId,
      userName: user.displayName,
      wonItem: selectedItem,
      createdAt: serverTimestamp()
    };
    
    // Award prize FIRST (addLicense and addBalance call saveDB internally)
    if (selectedItem.type === 'product' && selectedItem.productId) {
      const product = db.products.find(p => p.id === selectedItem.productId);
      if (product) {
        const mask = db.settings.licenseMask || 'BANGER-XXXX-XXXX-RIP';
        const key = mask.replace(/X/g, () => Math.random().toString(36).substring(2, 3).toUpperCase());
        
        // Calculate expiry date based on licenseDuration (default 30 days if not specified)
        const durationDays = selectedItem.licenseDuration || 30;
        const expiresAt = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString();
        
        addLicense({
          userId: userId,
          userEmail: user.email,
          productId: selectedItem.productId,
          productName: selectedItem.productName || product.name,
          key: key,
          type: durationDays >= 9999 ? 'lifetime' : durationDays >= 365 ? 'yearly' : durationDays >= 30 ? 'monthly' : durationDays >= 7 ? 'weekly' : 'daily',
          expiresAt: expiresAt,
          status: 'active'
        });
      }
    } else if (selectedItem.type === 'balance' && selectedItem.balanceAmount) {
      addBalance(userId, selectedItem.balanceAmount);
    }
    
    // Now add case opening record and save (get fresh DB after addLicense/addBalance)
    const freshDb = getDB();
    freshDb.caseOpenings.push(caseOpening);
    saveDB(freshDb);
  }
  
  return selectedItem;
}

export function getCaseOpenings(userId?: string): CaseOpening[] {
  const db = getDB();
  if (userId) {
    return db.caseOpenings.filter(co => co.userId === userId);
  }
  return db.caseOpenings;
}

export function subscribeToGiveaways(callback: (giveaways: Giveaway[]) => void): Unsubscribe {
  callback(getGiveaways());
  
  const interval = setInterval(() => {
    callback(getGiveaways());
  }, 1000);
  
  return () => clearInterval(interval);
}

export function subscribeToCases(callback: (cases: Case[]) => void): Unsubscribe {
  callback(getCases());
  
  const interval = setInterval(() => {
    callback(getCases());
  }, 1000);
  
  return () => clearInterval(interval);
}

// API Keys - HWID Binding for Licenses
export function getApiKeys(): ApiKey[] {
  const db = getDB();
  return db.apiKeys || [];
}

export function banApiKey(id: string, reason: string): void {
  const db = getDB();
  const index = db.apiKeys.findIndex(k => k.id === id);
  if (index !== -1) {
    db.apiKeys[index].isBanned = true;
    db.apiKeys[index].banReason = reason;
    db.apiKeys[index].status = 'expired';
    saveDBSync(db);
  }
}

export function unbanApiKey(id: string): void {
  const db = getDB();
  const index = db.apiKeys.findIndex(k => k.id === id);
  if (index !== -1) {
    db.apiKeys[index].isBanned = false;
    db.apiKeys[index].banReason = undefined;
    
    // Check if still valid
    const now = new Date();
    const expiry = new Date(db.apiKeys[index].expiresAt);
    if (expiry > now) {
      db.apiKeys[index].status = 'active';
    }
    
    saveDBSync(db);
  }
}

export function deleteApiKey(id: string): void {
  const db = getDB();
  db.apiKeys = db.apiKeys.filter(k => k.id !== id);
  saveDBSync(db);
}

export function banHwid(hwid: string): void {
  const db = getDB();
  if (!db.settings.bannedHwids) {
    db.settings.bannedHwids = [];
  }
  if (!db.settings.bannedHwids.includes(hwid)) {
    db.settings.bannedHwids.push(hwid);
    saveDBSync(db);
  }
}

export function unbanHwid(hwid: string): void {
  const db = getDB();
  if (db.settings.bannedHwids) {
    db.settings.bannedHwids = db.settings.bannedHwids.filter(h => h !== hwid);
    saveDBSync(db);
  }
}

export function banKey(key: string): void {
  const db = getDB();
  if (!db.settings.bannedKeys) {
    db.settings.bannedKeys = [];
  }
  if (!db.settings.bannedKeys.includes(key)) {
    db.settings.bannedKeys.push(key);
    
    // Also ban the API key if exists
    const apiKey = db.apiKeys.find(k => k.key === key);
    if (apiKey) {
      const index = db.apiKeys.findIndex(k => k.key === key);
      if (index !== -1) {
        db.apiKeys[index].isBanned = true;
        db.apiKeys[index].banReason = 'Key banned by admin';
        db.apiKeys[index].status = 'expired';
      }
    }
    
    saveDBSync(db);
  }
}

export function unbanKey(key: string): void {
  const db = getDB();
  if (db.settings.bannedKeys) {
    db.settings.bannedKeys = db.settings.bannedKeys.filter(k => k !== key);
    
    // Also unban the API key if exists
    const apiKey = db.apiKeys.find(k => k.key === key);
    if (apiKey && apiKey.banReason === 'Key banned by admin') {
      const index = db.apiKeys.findIndex(k => k.key === key);
      if (index !== -1) {
        db.apiKeys[index].isBanned = false;
        db.apiKeys[index].banReason = undefined;
        
        // Check if still valid
        const now = new Date();
        const expiry = new Date(db.apiKeys[index].expiresAt);
        if (expiry > now) {
          db.apiKeys[index].status = 'active';
        }
      }
    }
    
    saveDBSync(db);
  }
}

export function verifyLicenseKey(key: string, hwid: string, productId: string, apiSecret: string): { success: boolean; data?: any; error?: string } {
  const settings = getSettings();
  
  // Verify API secret
  if (settings.apiSecretKey !== apiSecret) {
    return { success: false, error: 'Invalid API secret' };
  }
  
  // Find license by key
  const db = getDB();
  const license = db.licenses.find(l => l.key === key);
  
  if (!license) {
    return { success: false, error: 'Invalid key' };
  }
  
  // Check if key is for the correct product
  if (license.productId !== productId) {
    return { success: false, error: 'Key not valid for this product' };
  }
  
  // Check if key is expired
  const now = new Date();
  const expiry = new Date(license.expiresAt);
  if (expiry < now) {
    // Update status to expired
    const index = db.licenses.findIndex(l => l.key === key);
    if (index !== -1) {
      db.licenses[index].status = 'expired';
      saveDBSync(db);
    }
    return { success: false, error: 'Key expired' };
  }
  
  // Check HWID - store in apiKeys for HWID binding
  let apiKey = db.apiKeys.find(k => k.key === key);
  
  if (!apiKey) {
    // First time use - create API key entry and bind HWID
    apiKey = {
      id: generateId(),
      key: license.key,
      productId: license.productId,
      productName: license.productName,
      hwid: hwid,
      expiresAt: license.expiresAt,
      status: 'active',
      userId: license.userId,
      userName: license.userEmail,
      createdAt: serverTimestamp()
    };
    db.apiKeys.push(apiKey);
    saveDBSync(db);
    
    const remainingTime = expiry.getTime() - now.getTime();
    const days = Math.floor(remainingTime / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remainingTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    return {
      success: true,
      data: {
        key: license.key,
        productId: license.productId,
        productName: license.productName,
        userId: license.userId,
        userEmail: license.userEmail,
        hwid: hwid,
        expiresAt: license.expiresAt,
        remainingDays: days,
        remainingHours: hours,
        status: 'active',
        message: 'HWID bound successfully',
        currentDateTime: now.toISOString()
      }
    };
  } else if (apiKey.hwid !== hwid) {
    return { success: false, error: 'HWID mismatch' };
  }
  
  // Valid key with matching HWID
  const remainingTime = expiry.getTime() - now.getTime();
  const days = Math.floor(remainingTime / (1000 * 60 * 60 * 24));
  const hours = Math.floor((remainingTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  
  return {
    success: true,
    data: {
      key: license.key,
      productId: license.productId,
      productName: license.productName,
      userId: license.userId,
      userEmail: license.userEmail,
      hwid: apiKey.hwid,
      expiresAt: license.expiresAt,
      remainingDays: days,
      remainingHours: hours,
      status: 'active',
      currentDateTime: now.toISOString()
    }
  };
}

