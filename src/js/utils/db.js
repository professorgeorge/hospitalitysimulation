// IndexedDB Helper
const DB_NAME = 'InvisibleHotelDB';
const DB_VERSION = 1;
const STORE_NAME = 'gameState';

const dbUtils = {
    init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);
            
            request.onerror = (e) => reject("IndexedDB error: " + e.target.errorCode);
            
            request.onsuccess = (e) => {
                this.db = e.target.result;
                resolve();
            };
            
            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                }
            };
        });
    },

    saveState(state) {
        return new Promise((resolve, reject) => {
            if (!this.db) return reject("DB not initialized");
            
            const tx = this.db.transaction([STORE_NAME], 'readwrite');
            const store = tx.objectStore(STORE_NAME);
            
            const stateToSave = { id: 1, data: JSON.stringify(state) };
            const request = store.put(stateToSave);
            
            request.onsuccess = () => resolve();
            request.onerror = () => reject("Error saving state");
        });
    },

    loadState() {
        return new Promise((resolve, reject) => {
            if (!this.db) return reject("DB not initialized");
            
            const tx = this.db.transaction([STORE_NAME], 'readonly');
            const store = tx.objectStore(STORE_NAME);
            const request = store.get(1);
            
            request.onsuccess = () => {
                if (request.result) {
                    resolve(JSON.parse(request.result.data));
                } else {
                    resolve(null);
                }
            };
            request.onerror = () => reject("Error loading state");
        });
    },

    clearState() {
        return new Promise((resolve, reject) => {
            if (!this.db) return reject("DB not initialized");
            const tx = this.db.transaction([STORE_NAME], 'readwrite');
            const store = tx.objectStore(STORE_NAME);
            store.clear();
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject();
        });
    }
};

window.dbUtils = dbUtils;
