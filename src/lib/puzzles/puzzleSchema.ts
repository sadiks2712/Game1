import { z } from 'zod';

export const PuzzleCategorySchema = z.enum([
  'riddle',
  'multiple_choice',
  'logic',
  'pattern',
  'memory',
]);

export const PuzzleDifficultySchema = z.enum(['easy', 'medium', 'hard']);

export const PuzzleSchema = z
  .object({
    id: z.string().min(2).max(80),
    question: z.string().min(8).max(400),
    options: z.tuple([
      z.string().min(1).max(140),
      z.string().min(1).max(140),
      z.string().min(1).max(140),
      z.string().min(1).max(140),
    ]),
    correctAnswer: z.string().min(1).max(140),
    explanation: z.string().min(6).max(360),
    difficulty: PuzzleDifficultySchema,
    category: PuzzleCategorySchema,
    memoryReveal: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const normalized = data.options.map((o) => o.trim().toLowerCase());
    if (new Set(normalized).size !== 4) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Options must contain 4 distinct choices.',
        path: ['options'],
      });
    }
    const trimmedAnswer = data.correctAnswer.trim();
    if (!data.options.some((o) => o.trim() === trimmedAnswer)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'correctAnswer must exactly match one of the four options.',
        path: ['correctAnswer'],
      });
    }
  });

export const AiPuzzlePayloadSchema = z
  .object({
    question: z.string().min(8).max(320),
    options: z.tuple([
      z.string().min(1).max(120),
      z.string().min(1).max(120),
      z.string().min(1).max(120),
      z.string().min(1).max(120),
    ]),
    correctAnswer: z.string().min(1).max(120),
    explanation: z.string().min(6).max(300),
    difficulty: PuzzleDifficultySchema,
    category: z.enum(['riddle', 'multiple_choice']),
  })
  .superRefine((data, ctx) => {
    const trimmedOptions = data.options.map((o) => o.trim());
    const lowerSet = new Set(trimmedOptions.map((o) => o.toLowerCase()));
    if (lowerSet.size !== 4) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'AI options must be 4 distinct strings.',
        path: ['options'],
      });
    }
    if (!trimmedOptions.includes(data.correctAnswer.trim())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'AI correctAnswer must match one of the options.',
        path: ['correctAnswer'],
      });
    }
  });
