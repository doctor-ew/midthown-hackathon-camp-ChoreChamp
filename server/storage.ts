import { users, chores, type User, type InsertUser, type Chore, type InsertChore, type UpdateChoreStatus } from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPoints(id: number, points: number): Promise<User | undefined>;

  // Chore methods
  getChore(id: number): Promise<Chore | undefined>;
  getAllChores(): Promise<Chore[]>;
  getChoresByAssignedTo(userId: number): Promise<Chore[]>;
  createChore(chore: InsertChore): Promise<Chore>;
  updateChoreStatus(id: number, update: UpdateChoreStatus, userId: number): Promise<Chore | undefined>;
  deleteChore(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private chores: Map<number, Chore>;
  private currentUserId: number;
  private currentChoreId: number;

  constructor() {
    this.users = new Map();
    this.chores = new Map();
    this.currentUserId = 1;
    this.currentChoreId = 1;

    // Initialize with sample users
    this.createUser({ name: "Parent", role: "parent" });
    this.createUser({ name: "Alex", role: "kid" });
    this.createUser({ name: "Jamie", role: "kid" });
    this.createUser({ name: "Sam", role: "kid" });
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id, points: 0 };
    this.users.set(id, user);
    return user;
  }

  async updateUserPoints(id: number, points: number): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser: User = { ...user, points: user.points + points };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getChore(id: number): Promise<Chore | undefined> {
    return this.chores.get(id);
  }

  async getAllChores(): Promise<Chore[]> {
    return Array.from(this.chores.values());
  }

  async getChoresByAssignedTo(userId: number): Promise<Chore[]> {
    return Array.from(this.chores.values()).filter(chore => chore.assignedToId === userId);
  }

  async createChore(insertChore: InsertChore): Promise<Chore> {
    const id = this.currentChoreId++;
    const chore: Chore = {
      ...insertChore,
      id,
      status: 'pending',
      completedAt: null,
      completedById: null,
      approvedAt: null,
      approvedById: null,
      rejectionReason: null,
    };
    this.chores.set(id, chore);
    return chore;
  }

  async updateChoreStatus(id: number, update: UpdateChoreStatus, userId: number): Promise<Chore | undefined> {
    const chore = this.chores.get(id);
    if (!chore) return undefined;

    let updatedChore: Chore;

    if (update.status === 'completed') {
      updatedChore = {
        ...chore,
        status: 'completed',
        completedAt: new Date(),
        completedById: userId,
      };
    } else if (update.status === 'approved') {
      updatedChore = {
        ...chore,
        status: 'approved',
        approvedAt: new Date(),
        approvedById: userId,
      };
      // Award points to the user who completed the chore
      if (chore.completedById) {
        await this.updateUserPoints(chore.completedById, chore.points);
      }
    } else if (update.status === 'rejected') {
      updatedChore = {
        ...chore,
        status: 'rejected',
        rejectionReason: update.rejectionReason || 'No reason provided',
        // Reset to pending state for retry
        completedAt: null,
        completedById: null,
      };
    } else {
      updatedChore = {
        ...chore,
        status: update.status,
      };
    }

    this.chores.set(id, updatedChore);
    return updatedChore;
  }

  async deleteChore(id: number): Promise<boolean> {
    return this.chores.delete(id);
  }
}

export const storage = new MemStorage();
