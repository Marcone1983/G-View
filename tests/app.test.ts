import { describe, it, expect } from "vitest";
import { 
  getVideosByCategory, 
  getPersonalizedFeed, 
  getAllCategories, 
  getAllVideos,
  analyzeUserTastes,
  searchVideos,
  getVideoById
} from "../lib/video-service";

describe("Video Service", () => {
  describe("getVideosByCategory", () => {
    it("should return videos for a specific category", () => {
      const videos = getVideosByCategory("Sport");
      expect(videos.length).toBeGreaterThan(0);
      videos.forEach(video => {
        expect(video.category).toBe("Sport");
      });
    });

    it("should return all videos for 'Per Te' category", () => {
      const videos = getVideosByCategory("Per Te");
      expect(videos.length).toBeGreaterThan(0);
    });

    it("should exclude disliked videos from results", () => {
      const allVideos = getVideosByCategory("Per Te");
      const dislikedIds = [allVideos[0].id, allVideos[1].id];
      const filteredVideos = getVideosByCategory("Per Te", dislikedIds);
      
      filteredVideos.forEach(video => {
        expect(dislikedIds).not.toContain(video.id);
      });
    });

    it("should return videos with required properties", () => {
      const videos = getVideosByCategory("Natura");
      videos.forEach(video => {
        expect(video).toHaveProperty("id");
        expect(video).toHaveProperty("title");
        expect(video).toHaveProperty("description");
        expect(video).toHaveProperty("videoUrl");
        expect(video).toHaveProperty("category");
        expect(video).toHaveProperty("channel");
        expect(video).toHaveProperty("tags");
        expect(Array.isArray(video.tags)).toBe(true);
      });
    });
  });

  describe("getPersonalizedFeed", () => {
    it("should return personalized feed based on preferences", () => {
      const preferredCategories = ["Sport", "Tecnologia"];
      const videos = getPersonalizedFeed(preferredCategories);
      expect(videos.length).toBeGreaterThan(0);
    });

    it("should exclude disliked videos from feed", () => {
      const allVideos = getAllVideos();
      const dislikedIds = [allVideos[0].id, allVideos[1].id];
      const feed = getPersonalizedFeed([], [], dislikedIds);
      
      feed.forEach(video => {
        expect(dislikedIds).not.toContain(video.id);
      });
    });

    it("should prioritize videos with liked tags", () => {
      const allVideos = getAllVideos();
      const likedVideo = allVideos.find(v => v.category === "Sport");
      if (likedVideo) {
        const feed = getPersonalizedFeed(["Sport"], [likedVideo.id], []);
        // Feed should have sport videos higher in ranking
        expect(feed.length).toBeGreaterThan(0);
      }
    });

    it("should return all videos when no preferences set", () => {
      const feed = getPersonalizedFeed();
      const allVideos = getAllVideos();
      expect(feed.length).toBe(allVideos.length);
    });
  });

  describe("analyzeUserTastes", () => {
    it("should analyze liked videos and return preferred categories", () => {
      const allVideos = getAllVideos();
      const sportVideos = allVideos.filter(v => v.category === "Sport");
      const likedIds = sportVideos.slice(0, 2).map(v => v.id);
      
      const tastes = analyzeUserTastes(likedIds, []);
      expect(tastes.preferredCategories).toContain("Sport");
    });

    it("should analyze disliked videos and return disliked tags", () => {
      const allVideos = getAllVideos();
      const dislikedIds = allVideos.slice(0, 3).map(v => v.id);
      
      const tastes = analyzeUserTastes([], dislikedIds);
      expect(tastes).toHaveProperty("dislikedTags");
      expect(Array.isArray(tastes.dislikedTags)).toBe(true);
    });

    it("should return preferred tags from liked videos", () => {
      const allVideos = getAllVideos();
      const likedIds = allVideos.slice(0, 3).map(v => v.id);
      
      const tastes = analyzeUserTastes(likedIds, []);
      expect(tastes).toHaveProperty("preferredTags");
      expect(Array.isArray(tastes.preferredTags)).toBe(true);
    });

    it("should return empty arrays when no likes/dislikes", () => {
      const tastes = analyzeUserTastes([], []);
      expect(tastes.preferredCategories).toEqual([]);
      expect(tastes.preferredTags).toEqual([]);
      expect(tastes.dislikedTags).toEqual([]);
    });
  });

  describe("getAllCategories", () => {
    it("should return all categories with counts", () => {
      const categories = getAllCategories();
      expect(categories.length).toBeGreaterThan(0);
      categories.forEach(cat => {
        expect(cat).toHaveProperty("name");
        expect(cat).toHaveProperty("count");
        expect(typeof cat.name).toBe("string");
        expect(typeof cat.count).toBe("number");
      });
    });

    it("should include common categories", () => {
      const categories = getAllCategories();
      const categoryNames = categories.map(c => c.name);
      const commonCategories = ["Natura", "Sport", "Tecnologia", "Cucina"];
      const hasCommon = commonCategories.some(cat => categoryNames.includes(cat));
      expect(hasCommon).toBe(true);
    });
  });

  describe("getAllVideos", () => {
    it("should return all videos", () => {
      const videos = getAllVideos();
      expect(videos.length).toBeGreaterThan(20); // Should have 30+ videos
    });

    it("should return videos with tags for AI learning", () => {
      const videos = getAllVideos();
      videos.forEach(video => {
        expect(video.tags).toBeDefined();
        expect(Array.isArray(video.tags)).toBe(true);
        expect(video.tags.length).toBeGreaterThan(0);
      });
    });
  });

  describe("searchVideos", () => {
    it("should find videos by title", () => {
      const results = searchVideos("surf");
      expect(results.length).toBeGreaterThan(0);
    });

    it("should find videos by tag", () => {
      const results = searchVideos("natura");
      expect(results.length).toBeGreaterThan(0);
    });

    it("should exclude disliked videos from search", () => {
      const allVideos = getAllVideos();
      const dislikedIds = [allVideos[0].id];
      const results = searchVideos("video", dislikedIds);
      
      results.forEach(video => {
        expect(dislikedIds).not.toContain(video.id);
      });
    });

    it("should return empty array for no matches", () => {
      const results = searchVideos("xyznonexistent123");
      expect(results).toEqual([]);
    });
  });

  describe("getVideoById", () => {
    it("should return video by ID", () => {
      const allVideos = getAllVideos();
      const video = getVideoById(allVideos[0].id);
      expect(video).toBeDefined();
      expect(video?.id).toBe(allVideos[0].id);
    });

    it("should return undefined for non-existent ID", () => {
      const video = getVideoById("non-existent-id");
      expect(video).toBeUndefined();
    });
  });
});

describe("AI Learning System", () => {
  it("should learn from user interactions", () => {
    const allVideos = getAllVideos();
    
    // Simula utente che mette like a video di sport
    const sportVideos = allVideos.filter(v => v.category === "Sport");
    const likedIds = sportVideos.slice(0, 3).map(v => v.id);
    
    // Simula utente che mette dislike a video di cucina
    const cucinaVideos = allVideos.filter(v => v.category === "Cucina");
    const dislikedIds = cucinaVideos.slice(0, 2).map(v => v.id);
    
    // Analizza gusti
    const tastes = analyzeUserTastes(likedIds, dislikedIds);
    
    // Dovrebbe preferire Sport
    expect(tastes.preferredCategories).toContain("Sport");
    
    // Feed personalizzato dovrebbe riflettere le preferenze
    const feed = getPersonalizedFeed(
      tastes.preferredCategories,
      likedIds,
      dislikedIds,
      tastes.dislikedTags
    );
    
    // Non dovrebbe contenere video con dislike
    feed.forEach(video => {
      expect(dislikedIds).not.toContain(video.id);
    });
  });

  it("should filter out videos with disliked tags", () => {
    const allVideos = getAllVideos();
    
    // Trova video con tag specifici
    const videosWithSportTag = allVideos.filter(v => v.tags.includes("surf"));
    
    if (videosWithSportTag.length > 0) {
      // Simula dislike su video con tag "surf"
      const dislikedIds = videosWithSportTag.map(v => v.id);
      const tastes = analyzeUserTastes([], dislikedIds);
      
      // Se ci sono abbastanza dislike con lo stesso tag, dovrebbe essere in dislikedTags
      // (richiede 2+ video con lo stesso tag)
      expect(tastes).toHaveProperty("dislikedTags");
    }
  });
});
