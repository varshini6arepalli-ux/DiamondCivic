
export enum IssueCategory {
  ROADS = 'Roads',
  STREETLIGHTS = 'Streetlights',
  GARBAGE = 'Garbage',
  WATER = 'Water',
  OTHER = 'Other'
}

export enum IssueStatus {
  PENDING = 'Pending',
  IN_PROGRESS = 'In Progress',
  RESOLVED = 'Resolved'
}

export enum Severity {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High'
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface TimelineEvent {
  id: string;
  type: 'status_change' | 'note' | 'creation' | 'media_added';
  content: string;
  timestamp: number;
  authorName: string;
  role: 'admin' | 'citizen';
}

export interface CivicIssue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  status: IssueStatus;
  severity: Severity;
  location: Coordinates;
  timestamp: number;
  imageUrl?: string;
  audioUrl?: string;
  aiAnalysis?: string;
  reporterId: string;
  timeline: TimelineEvent[];
}

export interface User {
  id: string;
  name: string;
  role: 'admin' | 'citizen';
}
