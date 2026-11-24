import { Timestamp } from 'firebase/firestore';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: TaskPriority;
  dueDate: Date | null;
  dueTime: string | null;
  projectId: string | null;
  tags: string[];
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt: Date | null;
}

export interface TaskDocument {
  title: string;
  description: string;
  completed: boolean;
  priority: TaskPriority;
  dueDate: Timestamp | null;
  dueTime: string | null;
  projectId: string | null;
  tags: string[];
  ownerId: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  completedAt: Timestamp | null;
}

export interface TaskInput {
  title: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: Date | null;
  dueTime?: string | null;
  projectId?: string | null;
  tags?: string[];
  completed?: boolean;
}

export interface TaskUpdate {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: Date | null;
  dueTime?: string | null;
  projectId?: string | null;
  tags?: string[];
  completed?: boolean;
}
