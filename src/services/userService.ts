import { User as FirebaseUser } from 'firebase/auth';
import {
  Timestamp,
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { UserProfile } from '../types/user';
import { VALIDATION_LIMITS } from '../utils/validation';
import { OperationType, db, handleFirestoreError } from './firebase';

const DEFAULT_STARTER_PROJECTS = [
  { id: 'default_personal', name: 'Personal', color: '#526B52' },
  { id: 'default_college', name: 'College', color: '#C58A43' },
  { id: 'default_work', name: 'Work', color: '#5A6B7C' },
];

const inFlightProfileInit = new Map<string, Promise<UserProfile>>();

async function runEnsureUserProfileAndDefaults(
  firebaseUser: FirebaseUser,
  preferredDisplayName?: string
): Promise<UserProfile> {
  const userPath = `users/${firebaseUser.uid}`;
  const userRef = doc(db, 'users', firebaseUser.uid);

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  const fallbackName =
    preferredDisplayName?.trim() ||
    firebaseUser.displayName?.trim() ||
    firebaseUser.email?.split('@')[0] ||
    'TaskFlow User';
  const sanitizedName = fallbackName.slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX);
  const sanitizedEmail = (firebaseUser.email || 'user@taskflow.app').slice(
    0,
    VALIDATION_LIMITS.EMAIL_MAX
  );
  const sanitizedPhoto = firebaseUser.photoURL
    ? firebaseUser.photoURL.slice(0, 500)
    : null;

  if (!snap.exists()) {
    const batch = writeBatch(db);
    batch.set(userRef, {
      uid: firebaseUser.uid,
      displayName: sanitizedName,
      email: sanitizedEmail,
      photoURL: sanitizedPhoto,
      defaultInitialized: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    for (const proj of DEFAULT_STARTER_PROJECTS) {
      const projRef = doc(db, 'users', firebaseUser.uid, 'projects', proj.id);
      batch.set(projRef, {
        name: proj.name,
        color: proj.color,
        ownerId: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }

    const now = new Date();
    return {
      uid: firebaseUser.uid,
      displayName: sanitizedName,
      email: sanitizedEmail,
      photoURL: sanitizedPhoto,
      defaultInitialized: true,
      createdAt: now,
      updatedAt: now,
    };
  }

  const data = snap.data();

  if (!data.defaultInitialized) {
    const batch = writeBatch(db);
    batch.update(userRef, {
      defaultInitialized: true,
      updatedAt: serverTimestamp(),
    });

    for (const proj of DEFAULT_STARTER_PROJECTS) {
      const projRef = doc(db, 'users', firebaseUser.uid, 'projects', proj.id);
      const existingProj = await getDoc(projRef);
      if (!existingProj.exists()) {
        batch.set(projRef, {
          name: proj.name,
          color: proj.color,
          ownerId: firebaseUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  }

  return {
    uid: data.uid,
    displayName: data.displayName,
    email: data.email,
    photoURL: data.photoURL ?? null,
    defaultInitialized: true,
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
    updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : new Date(),
  };
}

export function ensureUserProfileAndDefaults(
  firebaseUser: FirebaseUser,
  preferredDisplayName?: string
): Promise<UserProfile> {
  const existingPromise = inFlightProfileInit.get(firebaseUser.uid);
  if (existingPromise) {
    return existingPromise;
  }

  const promise = runEnsureUserProfileAndDefaults(firebaseUser, preferredDisplayName).finally(
    () => {
      inFlightProfileInit.delete(firebaseUser.uid);
    }
  );
  inFlightProfileInit.set(firebaseUser.uid, promise);
  return promise;
}

export async function updateUserProfileRecord(
  userId: string,
  updates: { displayName?: string; photoURL?: string | null }
): Promise<void> {
  const userPath = `users/${userId}`;
  const userRef = doc(db, 'users', userId);
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.displayName !== undefined) {
    const trimmed = updates.displayName.trim().slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX);
    if (!trimmed) {
      throw new Error('Display name cannot be empty.');
    }
    payload.displayName = trimmed;
  }

  if (updates.photoURL !== undefined) {
    payload.photoURL = updates.photoURL ? updates.photoURL.slice(0, 500) : null;
  }

  try {
    await updateDoc(userRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}
