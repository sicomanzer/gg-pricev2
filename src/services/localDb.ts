export interface RecommendationRecord {
  id: string; // symbol_date format
  symbol: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
}

const DB_NAME = 'StockScannerDB';
const STORE_NAME = 'daily_recommendations';
const DB_VERSION = 1;

export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('IndexedDB error:', request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('date', 'date', { unique: false });
      }
    };
  });
};

export const addRecommendation = async (symbol: string): Promise<void> => {
  const db = await initDB();
  const date = new Date().toISOString().split('T')[0];
  const id = `${symbol}_${date}`;
  
  const record: RecommendationRecord = {
    id,
    symbol,
    date,
    timestamp: Date.now()
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(record);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const getTodayRecommendations = async (): Promise<Set<string>> => {
  const db = await initDB();
  const date = new Date().toISOString().split('T')[0];

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('date');
    const request = index.getAll(IDBKeyRange.only(date));

    request.onsuccess = () => {
      const records = request.result as RecommendationRecord[];
      const symbols = new Set(records.map(r => r.symbol));
      resolve(symbols);
    };

    request.onerror = () => reject(request.error);
  });
};

export const clearOldRecommendations = async (): Promise<void> => {
  const db = await initDB();
  const today = new Date().toISOString().split('T')[0];

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('date');
    const request = index.openCursor();

    request.onsuccess = (event) => {
      const cursor = (event.target as IDBRequest).result as IDBCursorWithValue;
      if (cursor) {
        const record = cursor.value as RecommendationRecord;
        if (record.date !== today) {
          cursor.delete();
        }
        cursor.continue();
      } else {
        resolve();
      }
    };
    
    request.onerror = () => reject(request.error);
  });
};
