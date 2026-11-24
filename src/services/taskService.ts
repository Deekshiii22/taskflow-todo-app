import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Task, TaskInput, TaskPriority, TaskUpdate } from '../types/task';
import {
  sanitizeDueTime,
  sanitizeTags,
  sanitizeTaskDescription,
  sanitizeTaskTitle,
} from '../utils/validation';
import { OperationType, db, handleFirestoreError } from './firebase';

const VALID_PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];

export function subscribeToTasks(
  userId: string,
  onData: (tasks: Task[]) => void,
  onError?: (error: Error) => void
): () => void {
  const path = `users/${userId}/tasks`;
  const q = query(
    collection(db, 'users', userId, 'tasks'),
    where('ownerId', '==', userId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const tasks: Task[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: data.title ?? '',
          description: data.description ?? '',
          completed: Boolean(data.completed),
          priority: VALID_PRIORITIES.includes(data.priority) ? data.priority : 'medium',
          dueDate: data.dueDate instanceof Timestamp ? data.dueDate.toDate() : null,
          dueTime: data.dueTime ?? null,
          projectId: data.projectId ?? null,
          tags: Array.isArray(data.tags) ? data.tags : [],
          ownerId: data.ownerId,
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
          updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : new Date(),
          completedAt: data.completedAt instanceof Timestamp ? data.completedAt.toDate() : null,
        };
      });
      onData(tasks);
    },
    (error) => {
      if (onError) {
        onError(error);
      }
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createTask(userId: string, input: TaskInput): Promise<string> {
  const path = `users/${userId}/tasks`;
  const title = sanitizeTaskTitle(input.title);
  if (!title) {
    throw new Error('Task title is required.');
  }

  const description = sanitizeTaskDescription(input.description ?? '');
  const priority: TaskPriority =
    input.priority && VALID_PRIORITIES.includes(input.priority) ? input.priority : 'medium';
  const dueDate = input.dueDate ? Timestamp.fromDate(input.dueDate) : null;
  const dueTime = dueDate ? sanitizeDueTime(input.dueTime) : null;
  const projectId = input.projectId ? input.projectId.trim() : null;
  const tags = sanitizeTags(input.tags ?? []);
  const completed = Boolean(input.completed);

  try {
    const docRef = await addDoc(collection(db, 'users', userId, 'tasks'), {
      title,
      description,
      completed,
      priority,
      dueDate,
      dueTime,
      projectId,
      tags,
      ownerId: userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      completedAt: completed ? serverTimestamp() : null,
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleTaskCompletion(
  userId: string,
  taskId: string,
  completed: boolean
): Promise<void> {
  const path = `users/${userId}/tasks/${taskId}`;
  try {
    await updateDoc(doc(db, 'users', userId, 'tasks', taskId), {
      completed,
      completedAt: completed ? serverTimestamp() : null,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateTask(
  userId: string,
  taskId: string,
  updates: TaskUpdate,
  wasCompleted?: boolean
): Promise<void> {
  const path = `users/${userId}/tasks/${taskId}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.title !== undefined) {
    const title = sanitizeTaskTitle(updates.title);
    if (!title) {
      throw new Error('Task title cannot be empty.');
    }
    payload.title = title;
  }

  if (updates.description !== undefined) {
    payload.description = sanitizeTaskDescription(updates.description);
  }

  if (updates.priority !== undefined) {
    payload.priority = VALID_PRIORITIES.includes(updates.priority)
      ? updates.priority
      : 'medium';
  }

  if (updates.dueDate !== undefined) {
    payload.dueDate = updates.dueDate ? Timestamp.fromDate(updates.dueDate) : null;
    if (!updates.dueDate && updates.dueTime === undefined) {
      payload.dueTime = null;
    }
  }

  if (updates.dueTime !== undefined) {
    payload.dueTime = sanitizeDueTime(updates.dueTime);
  }

  if (updates.projectId !== undefined) {
    payload.projectId = updates.projectId ? updates.projectId.trim() : null;
  }

  if (updates.tags !== undefined) {
    payload.tags = sanitizeTags(updates.tags);
  }

  if (updates.completed !== undefined) {
    payload.completed = updates.completed;
    if (updates.completed) {
      if (!wasCompleted) {
        payload.completedAt = serverTimestamp();
      }
    } else {
      payload.completedAt = null;
    }
  }

  try {
    await updateDoc(doc(db, 'users', userId, 'tasks', taskId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTask(userId: string, taskId: string): Promise<void> {
  const path = `users/${userId}/tasks/${taskId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'tasks', taskId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
