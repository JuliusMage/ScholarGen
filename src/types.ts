export type GenerationType = 'exam' | 'quiz' | 'slides' | 'flashcards';

export interface Question {
  question: string;
  options?: string[];
  answer: string;
  explanation?: string;
  points?: number;
}

export interface SlideContent {
  title: string;
  bulletPoints: string[];
  notes?: string;
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface GeneratedContent {
  type: GenerationType;
  title: string;
  description: string;
  metadata?: {
    difficulty: string;
    subject: string;
    targetAudience: string;
  };
  content: {
    questions?: Question[];
    slides?: SlideContent[];
    flashcards?: Flashcard[];
  };
}
