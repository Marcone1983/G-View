import { pgTable, text, serial, integer, timestamp, boolean, json, decimal, uuid } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// Users table
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: timestamp("email_verified"),
  image: text("image"),
  password: text("password"),
  points: integer("points").default(0),
  level: integer("level").default(1),
  badges: json("badges").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Series table
export const series = pgTable("series", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description"),
  thumbnail: text("thumbnail"),
  creatorId: uuid("creator_id").notNull().references(() => users.id),
  category: text("category"),
  tags: json("tags").$type<string[]>().default([]),
  episodes: integer("episodes").default(0),
  views: integer("views").default(0),
  likes: integer("likes").default(0),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  ratingCount: integer("rating_count").default(0),
  price: decimal("price", { precision: 10, scale: 2 }),
  rentPrice: decimal("rent_price", { precision: 10, scale: 2 }),
  rentDuration: integer("rent_duration"), // in days
  isPublished: boolean("is_published").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Episodes table
export const episodes = pgTable("episodes", {
  id: uuid("id").primaryKey().defaultRandom(),
  seriesId: uuid("series_id").notNull().references(() => series.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  episodeNumber: integer("episode_number").notNull(),
  videoUrl: text("video_url"),
  thumbnail: text("thumbnail"),
  duration: integer("duration"), // in seconds
  views: integer("views").default(0),
  likes: integer("likes").default(0),
  // Remotion composition data
  composition: json("composition").$type<{
    scenes: Array<{
      id: string;
      duration: number;
      background: string;
      elements: Array<{
        id: string;
        type: "text" | "shape" | "image";
        content: string;
        x: number;
        y: number;
        width: number;
        height: number;
        style: Record<string, any>;
      }>;
    }>;
  }>(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Transactions table (purchases and rentals)
export const transactions = pgTable("transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  seriesId: uuid("series_id").notNull().references(() => series.id),
  type: text("type").notNull(), // "purchase" | "rental"
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  royalty: decimal("royalty", { precision: 10, scale: 2 }).notNull(), // 5% of amount
  rentExpiresAt: timestamp("rent_expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Reviews table
export const reviews = pgTable("reviews", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  seriesId: uuid("series_id").notNull().references(() => series.id),
  rating: integer("rating").notNull(), // 1-5 stars
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Tournaments table
export const tournaments = pgTable("tournaments", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  theme: text("theme").notNull(),
  description: text("description"),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  votingEndDate: timestamp("voting_end_date").notNull(),
  prize: text("prize"),
  status: text("status").notNull(), // "upcoming" | "active" | "voting" | "ended"
  winnerId: uuid("winner_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Tournament submissions table
export const tournamentSubmissions = pgTable("tournament_submissions", {
  id: uuid("id").primaryKey().defaultRandom(),
  tournamentId: uuid("tournament_id").notNull().references(() => tournaments.id, { onDelete: "cascade" }),
  seriesId: uuid("series_id").notNull().references(() => series.id),
  userId: uuid("user_id").notNull().references(() => users.id),
  votes: integer("votes").default(0),
  rank: integer("rank"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Votes table
export const votes = pgTable("votes", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  submissionId: uuid("submission_id").notNull().references(() => tournamentSubmissions.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Favorites table
export const favorites = pgTable("favorites", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  seriesId: uuid("series_id").references(() => series.id, { onDelete: "cascade" }),
  channelId: text("channel_id"), // for IPTV channels
  type: text("type").notNull(), // "series" | "channel"
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  series: many(series),
  transactions: many(transactions),
  reviews: many(reviews),
  submissions: many(tournamentSubmissions),
  votes: many(votes),
  favorites: many(favorites),
}));

export const seriesRelations = relations(series, ({ one, many }) => ({
  creator: one(users, {
    fields: [series.creatorId],
    references: [users.id],
  }),
  episodes: many(episodes),
  transactions: many(transactions),
  reviews: many(reviews),
  submissions: many(tournamentSubmissions),
  favorites: many(favorites),
}));

export const episodesRelations = relations(episodes, ({ one }) => ({
  series: one(series, {
    fields: [episodes.seriesId],
    references: [series.id],
  }),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  user: one(users, {
    fields: [transactions.userId],
    references: [users.id],
  }),
  series: one(series, {
    fields: [transactions.seriesId],
    references: [series.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
  series: one(series, {
    fields: [reviews.seriesId],
    references: [series.id],
  }),
}));

export const tournamentsRelations = relations(tournaments, ({ one, many }) => ({
  winner: one(users, {
    fields: [tournaments.winnerId],
    references: [users.id],
  }),
  submissions: many(tournamentSubmissions),
}));

export const tournamentSubmissionsRelations = relations(tournamentSubmissions, ({ one, many }) => ({
  tournament: one(tournaments, {
    fields: [tournamentSubmissions.tournamentId],
    references: [tournaments.id],
  }),
  series: one(series, {
    fields: [tournamentSubmissions.seriesId],
    references: [series.id],
  }),
  user: one(users, {
    fields: [tournamentSubmissions.userId],
    references: [users.id],
  }),
  votes: many(votes),
}));

export const votesRelations = relations(votes, ({ one }) => ({
  user: one(users, {
    fields: [votes.userId],
    references: [users.id],
  }),
  submission: one(tournamentSubmissions, {
    fields: [votes.submissionId],
    references: [tournamentSubmissions.id],
  }),
}));

export const favoritesRelations = relations(favorites, ({ one }) => ({
  user: one(users, {
    fields: [favorites.userId],
    references: [users.id],
  }),
  series: one(series, {
    fields: [favorites.seriesId],
    references: [series.id],
  }),
}));
