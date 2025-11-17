import {
  users,
  campaigns,
  campaignMembers,
  threads,
  characters,
  posts,
  macros,
  type User,
  type UpsertUser,
  type Campaign,
  type InsertCampaign,
  type CampaignMember,
  type Thread,
  type InsertThread,
  type Character,
  type InsertCharacter,
  type Post,
  type InsertPost,
  type Macro,
  type InsertMacro,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Campaign operations
  createCampaign(campaign: InsertCampaign): Promise<Campaign>;
  getCampaign(id: string): Promise<Campaign | undefined>;
  getCampaignsByUser(userId: string): Promise<Campaign[]>;
  addCampaignMember(campaignId: string, userId: string, role: string): Promise<CampaignMember>;
  getCampaignMembers(campaignId: string): Promise<CampaignMember[]>;

  // Thread operations
  createThread(thread: InsertThread): Promise<Thread>;
  getThreadsByCampaign(campaignId: string): Promise<Thread[]>;
  getThread(id: string): Promise<Thread | undefined>;

  // Character operations
  createCharacter(character: InsertCharacter): Promise<Character>;
  getCharactersByCampaign(campaignId: string): Promise<Character[]>;
  getCharacter(id: string): Promise<Character | undefined>;
  updateCharacter(id: string, sheetData: any): Promise<Character | undefined>;

  // Post operations
  createPost(post: InsertPost): Promise<Post>;
  getPostsByThread(threadId: string): Promise<Post[]>;

  // Macro operations
  createMacro(macro: InsertMacro): Promise<Macro>;
  getMacrosByCharacter(characterId: string): Promise<Macro[]>;
  getMacrosByCampaign(campaignId: string): Promise<Macro[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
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

  // Campaign operations
  async createCampaign(campaignData: InsertCampaign): Promise<Campaign> {
    const [campaign] = await db.insert(campaigns).values(campaignData).returning();
    
    // Automatically add the creator as a GM member
    await this.addCampaignMember(campaign.id, campaignData.gmId, "gm");
    
    return campaign;
  }

  async getCampaign(id: string): Promise<Campaign | undefined> {
    const [campaign] = await db.select().from(campaigns).where(eq(campaigns.id, id));
    return campaign;
  }

  async getCampaignsByUser(userId: string): Promise<Campaign[]> {
    const memberCampaigns = await db
      .select({ campaign: campaigns })
      .from(campaignMembers)
      .innerJoin(campaigns, eq(campaignMembers.campaignId, campaigns.id))
      .where(eq(campaignMembers.userId, userId));
    
    return memberCampaigns.map(mc => mc.campaign);
  }

  async addCampaignMember(campaignId: string, userId: string, role: string): Promise<CampaignMember> {
    const [member] = await db
      .insert(campaignMembers)
      .values({ campaignId, userId, role })
      .returning();
    return member;
  }

  async getCampaignMembers(campaignId: string): Promise<CampaignMember[]> {
    return db.select().from(campaignMembers).where(eq(campaignMembers.campaignId, campaignId));
  }

  // Thread operations
  async createThread(threadData: InsertThread): Promise<Thread> {
    const [thread] = await db.insert(threads).values(threadData).returning();
    return thread;
  }

  async getThreadsByCampaign(campaignId: string): Promise<Thread[]> {
    return db
      .select()
      .from(threads)
      .where(eq(threads.campaignId, campaignId))
      .orderBy(desc(threads.updatedAt));
  }

  async getThread(id: string): Promise<Thread | undefined> {
    const [thread] = await db.select().from(threads).where(eq(threads.id, id));
    return thread;
  }

  // Character operations
  async createCharacter(characterData: InsertCharacter): Promise<Character> {
    const [character] = await db.insert(characters).values(characterData).returning();
    return character;
  }

  async getCharactersByCampaign(campaignId: string): Promise<Character[]> {
    return db.select().from(characters).where(eq(characters.campaignId, campaignId));
  }

  async getCharacter(id: string): Promise<Character | undefined> {
    const [character] = await db.select().from(characters).where(eq(characters.id, id));
    return character;
  }

  async updateCharacter(id: string, sheetData: any): Promise<Character | undefined> {
    const [character] = await db
      .update(characters)
      .set({ sheetData, updatedAt: new Date() })
      .where(eq(characters.id, id))
      .returning();
    return character;
  }

  // Post operations
  async createPost(postData: InsertPost): Promise<Post> {
    const [post] = await db.insert(posts).values(postData).returning();
    return post;
  }

  async getPostsByThread(threadId: string): Promise<Post[]> {
    return db
      .select()
      .from(posts)
      .where(eq(posts.threadId, threadId))
      .orderBy(posts.createdAt);
  }

  // Macro operations
  async createMacro(macroData: InsertMacro): Promise<Macro> {
    const [macro] = await db.insert(macros).values(macroData).returning();
    return macro;
  }

  async getMacrosByCharacter(characterId: string): Promise<Macro[]> {
    return db.select().from(macros).where(eq(macros.characterId, characterId));
  }

  async getMacrosByCampaign(campaignId: string): Promise<Macro[]> {
    return db
      .select()
      .from(macros)
      .where(and(eq(macros.campaignId, campaignId), eq(macros.visibility, "public")));
  }
}

export const storage = new DatabaseStorage();
