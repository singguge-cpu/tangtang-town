import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

export function handleFirestoreError(error, operationType, path) {
  const u = auth.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid ?? null,
      email: u?.email ?? null,
      emailVerified: u?.emailVerified ?? null,
      isAnonymous: u?.isAnonymous ?? null,
      tenantId: u?.tenantId ?? null,
      providerInfo: u?.providerData?.map((p) => ({ providerId: p.providerId, email: p.email })) || [],
    },
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function signInWithGoogle() {
  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return null;
  }
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signOutGoogle() {
  await signOut(auth);
}

export function observeAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function saveTownToCloud(state) {
  const user = auth.currentUser;
  if (!user) return null;

  const nowIso = new Date().toISOString();
  const savePath = `townSaves/${user.uid}`;
  const stateJson = JSON.stringify(state);

  const savePayload = {
    ownerId: user.uid,
    stateJson: stateJson.slice(0, 65500),
    day: Math.max(1, Math.min(100000, Number(state.day) || 1)),
    level: Math.max(1, Math.min(1000, Number(state.level) || 1)),
    prosperity: Math.max(0, Math.min(10000000, Number(state.prosperity) || 0)),
    population: Math.max(0, Math.min(10000000, Number(state.population) || 0)),
    updatedAt: nowIso,
  };

  try {
    await setDoc(doc(db, 'townSaves', user.uid), savePayload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, savePath);
  }

  // Also sync PII-free public mayor ranking entry
  const lbPath = `leaderboard/${user.uid}`;
  const rawName = (user.displayName || '阳光镇长').trim().slice(0, 60) || '阳光镇长';
  const lbPayload = {
    ownerId: user.uid,
    displayName: rawName,
    level: savePayload.level,
    prosperity: savePayload.prosperity,
    population: savePayload.population,
    roomsVisited: Math.max(0, Math.min(12, Array.isArray(state.roomsVisited) ? state.roomsVisited.length : 0)),
    updatedAt: nowIso,
  };

  try {
    await setDoc(doc(db, 'leaderboard', user.uid), lbPayload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, lbPath);
  }

  return savePayload;
}

export async function loadTownFromCloud() {
  const user = auth.currentUser;
  if (!user) return null;
  const savePath = `townSaves/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'townSaves', user.uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return data?.stateJson ? JSON.parse(data.stateJson) : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, savePath);
  }
}

export async function fetchLeaderboard() {
  if (!auth.currentUser) return [];
  try {
    const q = query(collection(db, 'leaderboard'), orderBy('prosperity', 'desc'), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'leaderboard');
  }
}
