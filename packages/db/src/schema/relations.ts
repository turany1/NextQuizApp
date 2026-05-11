import { relations } from "drizzle-orm";
import { users } from "./users";
import { questions, answers } from "./questions";
import { quizSessions, sessionAnswers } from "./sessions";

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(quizSessions),
}));

export const questionsRelations = relations(questions, ({ many }) => ({
  answers: many(answers),
  sessionAnswers: many(sessionAnswers),
}));

export const answersRelations = relations(answers, ({ one, many }) => ({
  question: one(questions, { fields: [answers.questionId], references: [questions.id] }),
  sessionAnswers: many(sessionAnswers),
}));

export const quizSessionsRelations = relations(quizSessions, ({ one, many }) => ({
  user: one(users, { fields: [quizSessions.userId], references: [users.id] }),
  answers: many(sessionAnswers),
}));

export const sessionAnswersRelations = relations(sessionAnswers, ({ one }) => ({
  session: one(quizSessions, { fields: [sessionAnswers.sessionId], references: [quizSessions.id] }),
  question: one(questions, { fields: [sessionAnswers.questionId], references: [questions.id] }),
  answer: one(answers, { fields: [sessionAnswers.answerId], references: [answers.id] }),
}));
