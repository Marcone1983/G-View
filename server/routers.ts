import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";
import * as db from "./db";
import * as videoApi from "./video-api";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ============================================
  // AI STORIES API
  // ============================================
  stories: router({
    // Get all stories
    list: publicProcedure.query(async () => {
      return db.getAllStories();
    }),

    // Get single story with episodes
    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const story = await db.getStoryById(input.id);
        if (!story) return null;
        
        const episodes = await db.getEpisodesByStory(input.id);
        return { ...story, episodes };
      }),

    // Create new story with AI-generated first episode
    create: publicProcedure
      .input(z.object({
        theme: z.string().min(10).max(1000),
        genre: z.string(),
        duration: z.enum(["short", "medium", "long"]),
        visitorId: z.string(),
      }))
      .mutation(async ({ input }) => {
        // Generate story title and first episode with AI
        const aiResponse = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `Sei uno sceneggiatore professionista italiano. Crea storie coinvolgenti e avvincenti.
              Rispondi SEMPRE in formato JSON valido con questa struttura:
              {
                "title": "Titolo della storia",
                "thumbnail": "emoji singolo che rappresenta la storia",
                "episode": {
                  "title": "Titolo episodio 1",
                  "content": "Contenuto narrativo dell'episodio (minimo 500 parole)",
                  "summary": "Breve riassunto in 2 frasi"
                },
                "voteOptions": [
                  {"text": "Prima opzione per continuare", "emoji": "emoji"},
                  {"text": "Seconda opzione per continuare", "emoji": "emoji"},
                  {"text": "Terza opzione per continuare", "emoji": "emoji"}
                ]
              }`
            },
            {
              role: "user",
              content: `Crea una storia di genere "${input.genre}" basata su questo tema: "${input.theme}".
              La storia deve essere ${input.duration === "short" ? "breve (2-3 minuti di lettura)" : input.duration === "medium" ? "media (5-7 minuti)" : "lunga (10-15 minuti)"}.
              Genera il primo episodio e 3 opzioni di voto per decidere come continua.`
            }
          ],
          response_format: { type: "json_object" }
        });

        const messageContent = aiResponse.choices[0].message.content;
        const aiContent = JSON.parse(typeof messageContent === 'string' ? messageContent : "{}");

        // Create story in database
        const storyId = await db.createStory({
          title: aiContent.title || `Storia: ${input.theme.substring(0, 50)}`,
          theme: input.theme,
          genre: input.genre,
          thumbnail: aiContent.thumbnail || "📖",
          creatorId: null, // Anonymous for now
        });

        // Create first episode
        const episodeId = await db.createEpisode({
          storyId,
          episodeNumber: 1,
          title: aiContent.episode?.title || "Episodio 1",
          content: aiContent.episode?.content || "Contenuto in generazione...",
          summary: aiContent.episode?.summary || "",
          duration: input.duration === "short" ? 3 : input.duration === "medium" ? 7 : 15,
        });

        // Create vote options
        if (aiContent.voteOptions && Array.isArray(aiContent.voteOptions)) {
          await db.createVoteOptions(episodeId, aiContent.voteOptions);
        }

        // Update user stats
        await db.incrementUserStat(input.visitorId, "storiesCreated", 50);

        return { storyId, episodeId };
      }),

    // Get episode with vote options
    getEpisode: publicProcedure
      .input(z.object({ storyId: z.number(), episodeNumber: z.number() }))
      .query(async ({ input }) => {
        const episodes = await db.getEpisodesByStory(input.storyId);
        const episode = episodes.find(e => e.episodeNumber === input.episodeNumber);
        if (!episode) return null;

        const voteOptions = await db.getVoteOptionsByEpisode(episode.id);
        return { ...episode, voteOptions };
      }),

    // Cast vote
    vote: publicProcedure
      .input(z.object({
        optionId: z.number(),
        visitorId: z.string(),
      }))
      .mutation(async ({ input }) => {
        const success = await db.castVote(input.optionId, input.visitorId);
        if (success) {
          await db.incrementUserStat(input.visitorId, "votesGiven", 10);
        }
        return { success };
      }),

    // Generate next episode based on winning vote
    generateNextEpisode: publicProcedure
      .input(z.object({ storyId: z.number() }))
      .mutation(async ({ input }) => {
        const story = await db.getStoryById(input.storyId);
        if (!story) throw new Error("Story not found");

        const latestEpisode = await db.getLatestEpisode(input.storyId);
        if (!latestEpisode) throw new Error("No episodes found");

        const voteOptions = await db.getVoteOptionsByEpisode(latestEpisode.id);
        const winningOption = voteOptions.reduce((a, b) => a.voteCount > b.voteCount ? a : b);

        // Generate next episode with AI
        const aiResponse = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `Sei uno sceneggiatore professionista italiano. Continua la storia in modo coerente.
              Rispondi in JSON: { "title": "...", "content": "...", "summary": "...", "voteOptions": [...] }`
            },
            {
              role: "user",
              content: `Storia: "${story.title}" (${story.genre})
              Tema originale: ${story.theme}
              Episodio precedente: ${latestEpisode.content}
              
              L'utente ha scelto: "${winningOption.optionText}"
              
              Genera l'episodio ${latestEpisode.episodeNumber + 1} seguendo questa scelta.`
            }
          ],
          response_format: { type: "json_object" }
        });

        const messageContent = aiResponse.choices[0].message.content;
        const aiContent = JSON.parse(typeof messageContent === 'string' ? messageContent : "{}");

        const episodeId = await db.createEpisode({
          storyId: input.storyId,
          episodeNumber: latestEpisode.episodeNumber + 1,
          title: aiContent.title || `Episodio ${latestEpisode.episodeNumber + 1}`,
          content: aiContent.content || "",
          summary: aiContent.summary || "",
          duration: 5,
        });

        if (aiContent.voteOptions) {
          await db.createVoteOptions(episodeId, aiContent.voteOptions);
        }

        return { episodeId };
      }),
  }),

  // ============================================
  // VIDEOS API (YouTube + Pexels + Pixabay + Mixkit)
  // ============================================
  videos: router({
    // Get videos by category from all sources
    list: publicProcedure
      .input(z.object({
        category: z.string().default("Per Te"),
        dislikedIds: z.array(z.string()).default([]),
      }))
      .query(async ({ input }) => {
        return videoApi.getVideosByCategory(input.category, input.dislikedIds);
      }),

    // Get personalized feed with AI learning
    feed: publicProcedure
      .input(z.object({
        preferredCategories: z.array(z.string()).default([]),
        likedIds: z.array(z.string()).default([]),
        dislikedIds: z.array(z.string()).default([]),
        dislikedTags: z.array(z.string()).default([]),
      }))
      .query(async ({ input }) => {
        return videoApi.getPersonalizedFeed(
          input.preferredCategories,
          input.likedIds,
          input.dislikedIds,
          input.dislikedTags
        );
      }),

    // Search YouTube videos
    search: publicProcedure
      .input(z.object({
        query: z.string(),
        maxResults: z.number().default(10),
      }))
      .query(async ({ input }) => {
        return videoApi.searchYouTubeVideos(input.query, input.maxResults);
      }),

    // Load all videos from all sources
    loadAll: publicProcedure.query(async () => {
      return videoApi.loadAllVideos();
    }),

    // Like/unlike video
    like: publicProcedure
      .input(z.object({
        videoId: z.number(),
        visitorId: z.string(),
        liked: z.boolean(),
      }))
      .mutation(async ({ input }) => {
        await db.likeVideo(input.videoId, input.visitorId, input.liked);
        if (input.liked) {
          await db.incrementUserStat(input.visitorId, "videosWatched", 5);
        }
        return { success: true };
      }),

    // Save video
    save: publicProcedure
      .input(z.object({
        videoId: z.number(),
        visitorId: z.string(),
        saved: z.boolean(),
      }))
      .mutation(async ({ input }) => {
        await db.saveVideo(input.videoId, input.visitorId, input.saved);
        return { success: true };
      }),
  }),

  // ============================================
  // USER PREFERENCES & STATS API
  // ============================================
  user: router({
    // Save preferences
    savePreferences: publicProcedure
      .input(z.object({
        visitorId: z.string(),
        categories: z.array(z.string()),
        watchTime: z.string(),
      }))
      .mutation(async ({ input }) => {
        await db.saveUserPreferences({
          visitorId: input.visitorId,
          categories: input.categories,
          watchTime: input.watchTime,
          onboardingComplete: true,
        });
        return { success: true };
      }),

    // Get preferences
    getPreferences: publicProcedure
      .input(z.object({ visitorId: z.string() }))
      .query(async ({ input }) => {
        return db.getUserPreferences(input.visitorId);
      }),

    // Get stats
    getStats: publicProcedure
      .input(z.object({ visitorId: z.string() }))
      .query(async ({ input }) => {
        return db.getOrCreateUserStats(input.visitorId);
      }),

    // Get badges
    getBadges: publicProcedure
      .input(z.object({ visitorId: z.string() }))
      .query(async ({ input }) => {
        return db.getUserBadges(input.visitorId);
      }),

    // Add watch time
    addWatchTime: publicProcedure
      .input(z.object({
        visitorId: z.string(),
        minutes: z.number(),
      }))
      .mutation(async ({ input }) => {
        await db.addWatchTime(input.visitorId, input.minutes);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
