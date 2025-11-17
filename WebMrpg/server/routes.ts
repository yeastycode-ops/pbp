import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { rollDice, evaluateMacro, applyMacroEffects } from "./diceRoller";
import { seedDatabase } from "./seed";
import {
  insertCampaignSchema,
  insertThreadSchema,
  insertCharacterSchema,
  insertPostSchema,
  insertMacroSchema,
} from "@shared/schema";
import { z } from "zod";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Seed route for demo data
  app.post("/api/seed", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await seedDatabase(userId);
      res.json({ message: "Database seeded successfully" });
    } catch (error) {
      console.error("Error seeding database:", error);
      res.status(500).json({ message: "Failed to seed database" });
    }
  });

  // Campaign routes
  app.post("/api/campaigns", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertCampaignSchema.parse({ ...req.body, gmId: userId });
      
      // Generate invite code
      const inviteCode = Math.random().toString(36).substring(2, 10).toUpperCase();
      const campaign = await storage.createCampaign({ ...data, inviteCode });
      
      res.json(campaign);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      console.error("Error creating campaign:", error);
      res.status(500).json({ message: "Failed to create campaign" });
    }
  });

  app.get("/api/campaigns", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const campaigns = await storage.getCampaignsByUser(userId);
      res.json(campaigns);
    } catch (error) {
      console.error("Error fetching campaigns:", error);
      res.status(500).json({ message: "Failed to fetch campaigns" });
    }
  });

  app.get("/api/campaigns/:id", isAuthenticated, async (req: any, res) => {
    try {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }
      res.json(campaign);
    } catch (error) {
      console.error("Error fetching campaign:", error);
      res.status(500).json({ message: "Failed to fetch campaign" });
    }
  });

  app.post("/api/campaigns/:id/join", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { inviteCode } = req.body;
      
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }
      
      if (campaign.inviteCode !== inviteCode) {
        return res.status(403).json({ message: "Invalid invite code" });
      }
      
      const member = await storage.addCampaignMember(req.params.id, userId, "player");
      res.json(member);
    } catch (error) {
      console.error("Error joining campaign:", error);
      res.status(500).json({ message: "Failed to join campaign" });
    }
  });

  // Thread routes
  app.post("/api/campaigns/:campaignId/threads", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertThreadSchema.parse({
        ...req.body,
        campaignId: req.params.campaignId,
        createdById: userId,
      });
      
      const thread = await storage.createThread(data);
      res.json(thread);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      console.error("Error creating thread:", error);
      res.status(500).json({ message: "Failed to create thread" });
    }
  });

  app.get("/api/campaigns/:campaignId/threads", isAuthenticated, async (req: any, res) => {
    try {
      const threads = await storage.getThreadsByCampaign(req.params.campaignId);
      res.json(threads);
    } catch (error) {
      console.error("Error fetching threads:", error);
      res.status(500).json({ message: "Failed to fetch threads" });
    }
  });

  // Character routes
  app.post("/api/campaigns/:campaignId/characters", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertCharacterSchema.parse({
        ...req.body,
        campaignId: req.params.campaignId,
        ownerId: req.body.type === "npc" ? null : userId,
      });
      
      const character = await storage.createCharacter(data);
      res.json(character);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      console.error("Error creating character:", error);
      res.status(500).json({ message: "Failed to create character" });
    }
  });

  app.get("/api/campaigns/:campaignId/characters", isAuthenticated, async (req: any, res) => {
    try {
      const characters = await storage.getCharactersByCampaign(req.params.campaignId);
      res.json(characters);
    } catch (error) {
      console.error("Error fetching characters:", error);
      res.status(500).json({ message: "Failed to fetch characters" });
    }
  });

  app.patch("/api/characters/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { sheetData } = req.body;
      const character = await storage.updateCharacter(req.params.id, sheetData);
      
      if (!character) {
        return res.status(404).json({ message: "Character not found" });
      }
      
      res.json(character);
    } catch (error) {
      console.error("Error updating character:", error);
      res.status(500).json({ message: "Failed to update character" });
    }
  });

  // Post routes
  app.post("/api/threads/:threadId/posts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      let diceRoll = null;
      
      // Process dice roll if provided
      if (req.body.diceRoll) {
        try {
          const rollResult = rollDice(req.body.diceRoll);
          diceRoll = {
            formula: rollResult.formula,
            result: rollResult.result,
            breakdown: rollResult.breakdown,
            isCritical: rollResult.isCritical,
            isFumble: rollResult.isFumble,
          };
        } catch (error) {
          return res.status(400).json({ message: `Invalid dice formula: ${error}` });
        }
      }
      
      const data = insertPostSchema.parse({
        threadId: req.params.threadId,
        authorId: userId,
        characterId: req.body.characterId || null,
        postType: req.body.postType,
        content: req.body.content,
        diceRoll,
      });
      
      const post = await storage.createPost(data);
      res.json(post);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      console.error("Error creating post:", error);
      res.status(500).json({ message: "Failed to create post" });
    }
  });

  app.get("/api/threads/:threadId/posts", isAuthenticated, async (req: any, res) => {
    try {
      const posts = await storage.getPostsByThread(req.params.threadId);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching posts:", error);
      res.status(500).json({ message: "Failed to fetch posts" });
    }
  });

  // Macro routes
  app.post("/api/macros", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertMacroSchema.parse({
        ...req.body,
        createdById: userId,
      });
      
      const macro = await storage.createMacro(data);
      res.json(macro);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      console.error("Error creating macro:", error);
      res.status(500).json({ message: "Failed to create macro" });
    }
  });

  app.post("/api/macros/:id/execute", isAuthenticated, async (req: any, res) => {
    try {
      const { characterId } = req.body;
      
      // Get the macro
      const macros = await storage.getMacrosByCharacter(characterId);
      const macro = macros.find(m => m.id === req.params.id);
      
      if (!macro) {
        return res.status(404).json({ message: "Macro not found" });
      }
      
      // Get character for sheet data
      const character = await storage.getCharacter(characterId);
      if (!character) {
        return res.status(404).json({ message: "Character not found" });
      }
      
      // Evaluate macro with character sheet
      const result = evaluateMacro(macro.formula, character.sheetData);
      
      // Apply effects to character sheet if any
      const updatedSheet = applyMacroEffects(
        macro.formula,
        character.sheetData,
        result.result
      );
      
      // Update character if sheet changed
      if (JSON.stringify(updatedSheet) !== JSON.stringify(character.sheetData)) {
        await storage.updateCharacter(characterId, updatedSheet);
      }
      
      res.json({ ...result, updatedSheet });
    } catch (error) {
      console.error("Error executing macro:", error);
      res.status(500).json({ message: `Failed to execute macro: ${error}` });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
