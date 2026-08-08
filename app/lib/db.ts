/* ---------------------------------------------------------------- types */

/**
 * A task as persisted. Absent values are `null`, never omitted and never
 * `undefined` — see specs/ui.md §5.4.
 */
export interface Task {
  id: number;
  text: string;
  done: boolean;
  goal_duration: number | null;
  actual_duration: number;
  is_running: boolean;
  last_started_at: number | null;
  importance: number;
  urgency: number;
  due_date: string | null;
  priority_score: number;
}

/* ------------------------------------------------------------ constants */

const DB_NAME = "voodo";
const DB_VERSION = 1;
const STORE_NAME = "tasks";
const STORAGE_KEY = "voodo.tasks.v1";

/* ---------------------------------------------------------------- store */

const openDB = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

export const getAllTasks = async (): Promise<Task[]> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result as Task[]);
    request.onerror = () => reject(request.error);
  });
};

export const saveTasks = async (tasks: Task[]): Promise<void> => {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, "readwrite");
  const store = tx.objectStore(STORE_NAME);
  store.clear();
  for (const task of tasks) {
    store.put(task);
  }
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

/** One-time migration from localStorage to IndexedDB */
export const migrateFromLocalStorage = async (): Promise<Task[] | null> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const tasks = JSON.parse(raw) as Task[];
    if (tasks.length > 0) {
      await saveTasks(tasks);
      localStorage.removeItem(STORAGE_KEY);
    }
    return tasks;
  } catch {
    return null;
  }
};
