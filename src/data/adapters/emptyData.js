// Shape of all user data held in memory. Both adapters load into this shape.
export function emptyData() {
  return {
    lessonProgress: {}, // lessonId -> { lessonId, completedSections[], lastSectionId, lastOpenedAt, completedAt }
    exerciseAttempts: [], // { id, exerciseId, topicId, lessonId, correct, hintsUsed, answer, context, createdAt }
    problemAttempts: [], // { id, problemId, topicId, status, verified, language, hintsUsed, viewedSolution, independent, isRevision, isAssessment, durationSec, code, createdAt }
    savedCode: {}, // `${problemId}:${language}` -> { problemId, language, code, updatedAt }
    snippets: [], // { id, title, language, code, createdAt, updatedAt }
    notes: [], // { id, title, body, topicId, problemId, createdAt, updatedAt }
    bookmarks: [], // { itemType, itemId, createdAt }
    revisionItems: {}, // `${itemType}:${itemId}` -> { id, itemType, itemId, rating, intervalDays, dueDate, reviewCount, lapses, lastReviewedAt, createdAt }
    revisionReviews: [], // { id, revisionItemId, itemType, itemId, rating, solvedWithoutSolution, dueDate, reviewedAt }
    topicProgress: {}, // topicId -> { topicId, masteryStatus, criteria, explanation, explanationUpdatedAt, updatedAt }
    assessments: [], // { id, topicId, scores, passed, details, createdAt }
    activity: [], // { id, kind, refId, topicId, createdAt }
  };
}
