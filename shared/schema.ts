import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(), // 'parent' or 'kid'
  points: integer("points").notNull().default(0),
});

export const chores = pgTable("chores", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  points: integer("points").notNull(),
  assignedToId: integer("assigned_to_id").notNull(),
  createdById: integer("created_by_id").notNull(),
  status: text("status").notNull().default('pending'), // 'pending', 'completed', 'approved', 'rejected'
  completedAt: timestamp("completed_at"),
  completedById: integer("completed_by_id"),
  approvedAt: timestamp("approved_at"),
  approvedById: integer("approved_by_id"),
  rejectionReason: text("rejection_reason"),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  points: true,
});

export const insertChoreSchema = createInsertSchema(chores).omit({
  id: true,
  status: true,
  completedAt: true,
  completedById: true,
  approvedAt: true,
  approvedById: true,
  rejectionReason: true,
});

export const updateChoreStatusSchema = z.object({
  status: z.enum(['pending', 'completed', 'approved', 'rejected']),
  rejectionReason: z.string().optional(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Chore = typeof chores.$inferSelect;
export type InsertChore = z.infer<typeof insertChoreSchema>;
export type UpdateChoreStatus = z.infer<typeof updateChoreStatusSchema>;
