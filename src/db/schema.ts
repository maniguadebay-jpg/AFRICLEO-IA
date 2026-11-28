import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  jsonb,
  real,
  index,
  primaryKey,
} from "drizzle-orm/pg-core";

export type ExamQuestion = {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("student"), // student | teacher | parent | admin
  level: text("level").notNull().default("lycee"), // college | lycee | universite | pro
  plan: text("plan").notNull().default("free"),
  planExpiresAt: timestamp("plan_expires_at"),
  credits: integer("credits").notNull().default(0), // portefeuille FCFA (sandbox marketplace)
  xp: integer("xp").notNull().default(0),
  streak: integer("streak").notNull().default(0),
  lastActiveDay: text("last_active_day"),
  parentCode: text("parent_code").notNull().unique(),
  goal: text("goal"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const courses = pgTable(
  "courses",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    subject: text("subject").notNull().default("Général"),
    level: text("level").notNull().default("lycee"),
    content: text("content").notNull(), // leçon structurée (markdown)
    sourceText: text("source_text"),
    sourceKind: text("source_kind").notNull().default("text"), // text | photo | ia
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("courses_user_idx").on(t.userId)]
);

export const flashcards = pgTable(
  "flashcards",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    front: text("front").notNull(),
    back: text("back").notNull(),
    ease: real("ease").notNull().default(2.5),
    intervalDays: integer("interval_days").notNull().default(0),
    repetitions: integer("repetitions").notNull().default(0),
    dueAt: timestamp("due_at").notNull().defaultNow(),
    lastReviewedAt: timestamp("last_reviewed_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("flashcards_user_due_idx").on(t.userId, t.dueAt)]
);

export const exams = pgTable(
  "exams",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    courseId: uuid("course_id").references(() => courses.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    subject: text("subject").notNull().default("Général"),
    questions: jsonb("questions").$type<ExamQuestion[]>().notNull(),
    durationMinutes: integer("duration_minutes").notNull().default(15),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("exams_user_idx").on(t.userId)]
);

export const examAttempts = pgTable(
  "exam_attempts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    examId: uuid("exam_id")
      .notNull()
      .references(() => exams.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    answers: jsonb("answers").$type<number[]>().notNull(),
    score: integer("score").notNull(),
    total: integer("total").notNull(),
    completedAt: timestamp("completed_at").notNull().defaultNow(),
  },
  (t) => [index("attempts_user_idx").on(t.userId)]
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    assistant: text("assistant").notNull().default("professeur"),
    role: text("role").notNull(), // user | assistant
    content: text("content").notNull(),
    engine: text("engine").notNull().default("local"), // local | gemini
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("messages_user_assistant_idx").on(t.userId, t.assistant)]
);

export const generations = pgTable(
  "generations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tool: text("tool").notNull(), // poster | logo | ad | social | website | video | voice | music | agent
    title: text("title").notNull(),
    output: text("output").notNull(),
    meta: jsonb("meta").$type<Record<string, string>>().default({}),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("generations_user_idx").on(t.userId)]
);

export const posts = pgTable("posts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  likesCount: integer("likes_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const postLikes = pgTable(
  "post_likes",
  {
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.postId, t.userId] })]
);

export const payments = pgTable("payments", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  provider: text("provider").notNull(), // orange | mtn | wave | card | quote
  phone: text("phone"),
  amount: integer("amount").notNull(), // FCFA
  plan: text("plan").notNull(),
  status: text("status").notNull().default("completed"), // pending | completed | cancelled | failed | quote
  reference: text("reference").notNull(),
  kind: text("kind").notNull().default("subscription"), // subscription | topup
  mode: text("mode").notNull().default("sandbox"), // sandbox | live (CinetPay)
  checkoutUrl: text("checkout_url"),
  confirmedAt: timestamp("confirmed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const activities = pgTable(
  "activities",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(), // chat | course | review | exam | studio | post
    xp: integer("xp").notNull().default(0),
    day: text("day").notNull(), // YYYY-MM-DD
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("activities_user_day_idx").on(t.userId, t.day)]
);

/* ---------------- Marketplace ---------------- */

export const listings = pgTable(
  "listings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sellerId: uuid("seller_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    generationId: uuid("generation_id").references(() => generations.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    category: text("category").notNull(), // poster | logo | ad | social | website | video | voice | music | agent
    price: integer("price").notNull().default(0), // FCFA
    output: text("output").notNull(), // snapshot du livrable
    meta: jsonb("meta").$type<Record<string, string>>().default({}),
    salesCount: integer("sales_count").notNull().default(0),
    status: text("status").notNull().default("active"), // active | removed
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("listings_status_idx").on(t.status)]
);

export const purchases = pgTable(
  "purchases",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    buyerId: uuid("buyer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    listingId: uuid("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    sellerId: uuid("seller_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    amount: integer("amount").notNull(),
    reference: text("reference").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("purchases_buyer_listing_idx").on(t.buyerId, t.listingId)]
);

/* ---------------- Classes (enseignants) ---------------- */

export const classes = pgTable("classes", {
  id: uuid("id").defaultRandom().primaryKey(),
  teacherId: uuid("teacher_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  subject: text("subject").notNull().default("Général"),
  level: text("level").notNull().default("lycee"),
  code: text("code").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const classMembers = pgTable(
  "class_members",
  {
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    joinedAt: timestamp("joined_at").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.classId, t.userId] })]
);

export const classShares = pgTable(
  "class_shares",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    sharedBy: uuid("shared_by")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("class_shares_class_idx").on(t.classId)]
);

export const classImports = pgTable(
  "class_imports",
  {
    shareId: uuid("share_id")
      .notNull()
      .references(() => classShares.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.shareId, t.userId] })]
);

export type Listing = typeof listings.$inferSelect;
export type Purchase = typeof purchases.$inferSelect;
export type Class = typeof classes.$inferSelect;
export type ClassShare = typeof classShares.$inferSelect;

export type User = typeof users.$inferSelect;
export type Course = typeof courses.$inferSelect;
export type Flashcard = typeof flashcards.$inferSelect;
export type Exam = typeof exams.$inferSelect;
export type ExamAttempt = typeof examAttempts.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Generation = typeof generations.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type Activity = typeof activities.$inferSelect;