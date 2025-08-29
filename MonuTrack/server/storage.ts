import {
  users,
  monuments,
  reports,
  type User,
  type UpsertUser,
  type Monument,
  type InsertMonument,
  type Report,
  type InsertReport,
  type ReportWithUser,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, count, and } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Monument operations
  getAllMonuments(): Promise<Monument[]>;
  createMonument(monument: InsertMonument): Promise<Monument>;
  
  // Report operations
  createReport(report: InsertReport): Promise<Report>;
  getUserReports(userId: string): Promise<Report[]>;
  getRecentReports(userId: string, limit?: number): Promise<Report[]>;
  getAllReports(): Promise<ReportWithUser[]>;
  updateReportStatus(reportId: string, status: string): Promise<Report | undefined>;
  
  // Admin operations
  getPendingReportsCount(): Promise<number>;
  getResolvedTodayCount(): Promise<number>;
  getTotalReportsCount(userId: string): Promise<number>;
  getCompletedReportsCount(userId: string): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Monument operations
  async getAllMonuments(): Promise<Monument[]> {
    return await db.select().from(monuments);
  }

  async createMonument(monument: InsertMonument): Promise<Monument> {
    const [newMonument] = await db
      .insert(monuments)
      .values(monument)
      .returning();
    return newMonument;
  }

  // Report operations
  async createReport(report: InsertReport & { userId: string; imageUrl?: string | null }): Promise<Report> {
    const [newReport] = await db
      .insert(reports)
      .values(report)
      .returning();
    return newReport;
  }

  async getUserReports(userId: string): Promise<Report[]> {
    return await db
      .select()
      .from(reports)
      .where(eq(reports.userId, userId))
      .orderBy(desc(reports.createdAt));
  }

  async getRecentReports(userId: string, limit: number = 5): Promise<Report[]> {
    return await db
      .select()
      .from(reports)
      .where(eq(reports.userId, userId))
      .orderBy(desc(reports.createdAt))
      .limit(limit);
  }

  async getAllReports(): Promise<ReportWithUser[]> {
    return await db
      .select({
        id: reports.id,
        userId: reports.userId,
        monumentId: reports.monumentId,
        monumentName: reports.monumentName,
        location: reports.location,
        problemType: reports.problemType,
        description: reports.description,
        urgency: reports.urgency,
        status: reports.status,
        imageUrl: reports.imageUrl,
        createdAt: reports.createdAt,
        updatedAt: reports.updatedAt,
        user: {
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
        }
      })
      .from(reports)
      .leftJoin(users, eq(reports.userId, users.id))
      .orderBy(desc(reports.createdAt)) as ReportWithUser[];
  }

  async updateReportStatus(reportId: string, status: string): Promise<Report | undefined> {
    const [updatedReport] = await db
      .update(reports)
      .set({ status, updatedAt: new Date() })
      .where(eq(reports.id, reportId))
      .returning();
    return updatedReport;
  }

  async getPendingReportsCount(): Promise<number> {
    const [result] = await db
      .select({ count: count() })
      .from(reports)
      .where(eq(reports.status, "under_review"));
    return result.count;
  }

  async getResolvedTodayCount(): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const [result] = await db
      .select({ count: count() })
      .from(reports)
      .where(eq(reports.status, "completed"));
    return result.count;
  }

  async getTotalReportsCount(userId: string): Promise<number> {
    const [result] = await db
      .select({ count: count() })
      .from(reports)
      .where(eq(reports.userId, userId));
    return result.count;
  }

  async getCompletedReportsCount(userId: string): Promise<number> {
    const [result] = await db
      .select({ count: count() })
      .from(reports)
      .where(and(eq(reports.userId, userId), eq(reports.status, "completed")));
    return result.count;
  }
}

export const storage = new DatabaseStorage();
