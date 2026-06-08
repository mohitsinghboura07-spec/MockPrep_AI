export type InterviewType = "Technical" | "HR" | "Managerial";

export interface InterviewConfig {
  jobDescription: string;
  interviewType: InterviewType;
  count: number;
}

export interface InterviewResult {
  question: string;
  answer: string;
  score: number; // out of 10
  feedback: string;
  improvement: string;
}

export type PageView = "home" | "interview" | "results";
