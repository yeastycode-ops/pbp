import { db } from "./db";
import { campaigns, threads, characters, posts, macros } from "@shared/schema";

export async function seedDatabase(userId: string) {
  console.log("Seeding database for user:", userId);

  // Check if user already has campaigns
  const existingCampaigns = await db.select().from(campaigns);
  if (existingCampaigns.length > 0) {
    console.log("Database already seeded");
    return;
  }

  // Create a demo campaign
  const [campaign] = await db
    .insert(campaigns)
    .values({
      name: "Dragon Heist Demo",
      description: "A thrilling adventure in Waterdeep",
      gmId: userId,
      inviteCode: "DEMO2024",
    })
    .returning();

  console.log("Created campaign:", campaign.name);

  // Create some threads
  const [thread1] = await db
    .insert(threads)
    .values({
      campaignId: campaign.id,
      name: "The Yawning Portal",
      description: "The adventure begins in the famous tavern",
      isPinned: true,
      createdById: userId,
    })
    .returning();

  const [thread2] = await db
    .insert(threads)
    .values({
      campaignId: campaign.id,
      name: "Character Planning",
      description: "Discuss character backstories and plans",
      isPinned: false,
      createdById: userId,
    })
    .returning();

  console.log("Created threads:", thread1.name, thread2.name);

  // Create a player character
  const [character1] = await db
    .insert(characters)
    .values({
      campaignId: campaign.id,
      name: "Aria the Brave",
      type: "pc",
      ownerId: userId,
      sheetData: {
        attributes: {
          title: "Attributes",
          fields: {
            str: { label: "Strength", value: 16, type: "number", editable: true },
            dex: { label: "Dexterity", value: 14, type: "number", editable: true },
            con: { label: "Constitution", value: 15, type: "number", editable: true },
            int: { label: "Intelligence", value: 10, type: "number", editable: true },
            wis: { label: "Wisdom", value: 12, type: "number", editable: true },
            cha: { label: "Charisma", value: 8, type: "number", editable: true },
          },
        },
        vitals: {
          title: "Vitals",
          fields: {
            hp: { label: "Hit Points", value: 45, type: "number", editable: true },
            maxhp: { label: "Max HP", value: 52, type: "number", editable: true },
            ac: { label: "Armor Class", value: 18, type: "number", editable: true },
          },
        },
      },
    })
    .returning();

  // Create an NPC
  const [character2] = await db
    .insert(characters)
    .values({
      campaignId: campaign.id,
      name: "Durnan the Innkeeper",
      type: "npc",
      ownerId: null, // GM-owned
      sheetData: {
        info: {
          title: "Info",
          fields: {
            occupation: { label: "Occupation", value: "Tavern Owner", type: "text", editable: true },
            location: { label: "Location", value: "Yawning Portal", type: "text", editable: true },
          },
        },
      },
    })
    .returning();

  console.log("Created characters:", character1.name, character2.name);

  // Create some posts
  await db.insert(posts).values([
    {
      threadId: thread1.id,
      authorId: userId,
      characterId: null,
      postType: "gm-narration",
      content: "The Yawning Portal is bustling with activity tonight. Adventurers from all corners of Faerûn gather around the famous well in the center of the tavern, sharing tales of dungeon delving and monster slaying.",
    },
    {
      threadId: thread1.id,
      authorId: userId,
      characterId: character1.id,
      postType: "in-character",
      content: "I approach the bar, my armor still dusty from the road. 'Durnan!' I call out, 'A pint of your finest ale, if you please!'",
    },
    {
      threadId: thread1.id,
      authorId: userId,
      characterId: null,
      postType: "out-of-character",
      content: "Rolling perception to see if I notice anything unusual in the tavern.",
      diceRoll: {
        formula: "1d20+2",
        result: 15,
        breakdown: "[13] + 2",
      },
    },
  ]);

  console.log("Created demo posts");

  // Create some macros
  await db.insert(macros).values([
    {
      characterId: character1.id,
      campaignId: null,
      createdById: userId,
      name: "Longsword Attack",
      formula: "1d20+5",
      visibility: "public",
    },
    {
      characterId: character1.id,
      campaignId: null,
      createdById: userId,
      name: "Damage Roll",
      formula: "1d8+3",
      visibility: "public",
    },
    {
      characterId: character1.id,
      campaignId: null,
      createdById: userId,
      name: "Take Damage",
      formula: "1d8,-{vitals.hp}",
      visibility: "private",
    },
  ]);

  console.log("Created demo macros");
  console.log("Database seeding complete!");
}
