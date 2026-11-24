import {
  Timestamp,
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { Project, ProjectInput, ProjectUpdate } from '../types/project';
import { sanitizeColor, sanitizeProjectName } from '../utils/validation';
import { OperationType, db, handleFirestoreError } from './firebase';

export function subscribeToProjects(
  userId: string,
  onData: (projects: Project[]) => void,
  onError?: (error: Error) => void
): () => void {
  const path = `users/${userId}/projects`;
  const q = query(
    collection(db, 'users', userId, 'projects'),
    where('ownerId', '==', userId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const projects: Project[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: data.name ?? 'Untitled',
          color: data.color ?? '#526B52',
          ownerId: data.ownerId,
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
          updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : new Date(),
        };
      });

      projects.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
      onData(projects);
    },
    (error) => {
      if (onError) {
        onError(error);
      }
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createProject(userId: string, input: ProjectInput): Promise<string> {
  const path = `users/${userId}/projects`;
  const name = sanitizeProjectName(input.name);
  if (!name) {
    throw new Error('Project name is required.');
  }
  const color = sanitizeColor(input.color);

  try {
    const ref = await addDoc(collection(db, 'users', userId, 'projects'), {
      name,
      color,
      ownerId: userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProject(
  userId: string,
  projectId: string,
  updates: ProjectUpdate
): Promise<void> {
  const path = `users/${userId}/projects/${projectId}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.name !== undefined) {
    const name = sanitizeProjectName(updates.name);
    if (!name) {
      throw new Error('Project name cannot be empty.');
    }
    payload.name = name;
  }

  if (updates.color !== undefined) {
    payload.color = sanitizeColor(updates.color);
  }

  try {
    await updateDoc(doc(db, 'users', userId, 'projects', projectId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProjectWithTasks(
  userId: string,
  projectId: string,
  action: 'unassign' | 'delete',
  associatedTaskIds: string[]
): Promise<void> {
  const path = `users/${userId}/projects/${projectId}`;
  const CHUNK_SIZE = 450;

  try {
    for (let i = 0; i < associatedTaskIds.length; i += CHUNK_SIZE) {
      const chunk = associatedTaskIds.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const taskId of chunk) {
        const taskRef = doc(db, 'users', userId, 'tasks', taskId);
        if (action === 'delete') {
          batch.delete(taskRef);
        } else {
          batch.update(taskRef, {
            projectId: null,
            updatedAt: serverTimestamp(),
          });
        }
      }
      if (i + CHUNK_SIZE >= associatedTaskIds.length) {
        batch.delete(doc(db, 'users', userId, 'projects', projectId));
      }
      await batch.commit();
    }

    if (associatedTaskIds.length === 0) {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'users', userId, 'projects', projectId));
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
