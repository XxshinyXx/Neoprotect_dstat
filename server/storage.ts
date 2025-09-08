import { NetworkStats, NetworkInterface } from "@shared/schema";

export interface IStorage {
  // Keep the existing user methods for compatibility
  getUser(id: string): Promise<any>;
  getUserByUsername(username: string): Promise<any>;
  createUser(user: any): Promise<any>;
  
  // Add network monitoring storage methods
  storeNetworkStats(stats: NetworkStats): Promise<void>;
  getLatestNetworkStats(): Promise<NetworkStats | undefined>;
  getNetworkStatsHistory(hours: number): Promise<NetworkStats[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, any>;
  private networkStatsHistory: NetworkStats[] = [];
  private maxHistorySize = 86400; // 24 hours of data (1 per second)

  constructor() {
    this.users = new Map();
  }

  async getUser(id: string): Promise<any> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<any> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: any): Promise<any> {
    const id = Math.random().toString(36);
    const user = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async storeNetworkStats(stats: NetworkStats): Promise<void> {
    this.networkStatsHistory.push(stats);
    
    // Keep only the last maxHistorySize entries
    if (this.networkStatsHistory.length > this.maxHistorySize) {
      this.networkStatsHistory = this.networkStatsHistory.slice(-this.maxHistorySize);
    }
  }

  async getLatestNetworkStats(): Promise<NetworkStats | undefined> {
    return this.networkStatsHistory[this.networkStatsHistory.length - 1];
  }

  async getNetworkStatsHistory(hours: number): Promise<NetworkStats[]> {
    const hoursInMs = hours * 60 * 60 * 1000;
    const cutoffTime = Date.now() - hoursInMs;
    
    return this.networkStatsHistory.filter(stats => 
      stats.trafficHistory.some(traffic => traffic.timestamp >= cutoffTime)
    );
  }
}

export const storage = new MemStorage();
