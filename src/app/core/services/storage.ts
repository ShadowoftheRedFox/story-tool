import { Service } from '@angular/core';
import { IStory } from '../models/story';
import { environment } from '../../../environments/environment';
import { Subject } from 'rxjs';

enum StorageKey {
    STORY = 'story',
}

export enum StorageContext {
    WEB,
    SERVER,
}

@Service({
    factory: () =>
        environment.STORAGE_CONTEXT == StorageContext.WEB
            ? new LocalStorage()
            : new ServerStorage(),
})
export abstract class StorageService {
    public storiesUpdated = new Subject<void>();

    public abstract getStories(): Promise<IStory[]>;
    public abstract getStory(id: number): Promise<IStory | undefined>;
    public abstract saveStory(story: IStory): Promise<number>;
    public abstract updateStory(story: IStory): Promise<void>;
    public abstract deleteStory(story: IStory): Promise<void>;

    public get context(): StorageContext {
        return environment.STORAGE_CONTEXT;
    }
}

interface Options<ReturnType, DataType = ReturnType> {
    onSuccess?: (data: ReturnType) => void;
    onError?: (error: any) => void;
    transformBefore?: (data: DataType) => DataType;
}

class LocalStorage extends StorageService {
    //#region Database
    private readonly dbName: string = environment.DATABASE_NAME;
    private readonly dbVersion: number = environment.DATABASE_VERSION;
    private db?: IDBDatabase;
    private initPromise?: Promise<IDBDatabase>;

    private readonly migrations: { [key: number]: (transaction: IDBTransaction) => void } = {
        1: (transaction) => {
            const db = transaction.db;
            let store: IDBObjectStore;
            if (!db.objectStoreNames.contains(StorageKey.STORY)) {
                store = db.createObjectStore(StorageKey.STORY, {
                    keyPath: 'id',
                    autoIncrement: true,
                });
            } else {
                store = transaction.objectStore(StorageKey.STORY);
            }
            store.createIndex('name', 'name', { unique: false });
            store.createIndex('created_date', 'created_date', { unique: false });
            store.createIndex('updated_date', 'updated_date', { unique: false });
        },
    };

    constructor() {
        super();
        this.initDB();
    }

    private async getDB() {
        return this.initDB();
    }

    public initDB() {
        if (this.initPromise !== undefined) {
            return this.initPromise;
        }

        const clear = () => {
            this.db = undefined;
            this.initPromise = undefined;
        };

        this.initPromise = new Promise<IDBDatabase>((resolve, reject) => {
            const req = indexedDB.open(this.dbName, this.dbVersion);
            req.onblocked = () => {
                // TODO popup
                alert('Please close all other tabs with this site open!');
            };

            req.onupgradeneeded = (ev) => {
                this.db = req.result;
                this.migrate(ev.oldVersion, ev.newVersion!, req.transaction!);
            };

            req.onerror = () => {
                console.error('Error initializing database:', req.error?.message);
                clear();
                reject(req.error);
            };

            req.onsuccess = () => {
                const db = req.result;
                this.db = db;
                db.onversionchange = () => {
                    db.close();
                    clear();

                    // TODO popup
                    alert('A new version of the site is ready. Please reload or close this tab!');
                };
                db.onerror = (ev) => {
                    console.error('DB error:', ev);
                };
                db.onclose = () => {
                    if (this.db === db) {
                        clear();
                    }
                    this.initDB();
                };
                resolve(db);
            };
        });

        return this.initPromise;
    }

    private migrate(old: number, current: number, transaction: IDBTransaction) {
        console.info(`Migrating data from version ${old} to ${current}`);
        for (let v = old + 1; v <= current; v++) {
            this.migrations[v](transaction);
        }
    }
    //#endregion

    //#region Shortcuts
    /** Shortcut to get a readonly transaction on the given key(s) */
    private async r(key: StorageKey | Iterable<StorageKey>) {
        return (await this.getDB()).transaction(key, 'readonly');
    }

    /** Shortcut to get a read and write transaction on the given key(s) */
    private async w(key: StorageKey | Iterable<StorageKey>) {
        return (await this.getDB()).transaction(key, 'readwrite');
    }

    /** Shortcut to get the store of the given key in readonly */
    private async sr(key: StorageKey) {
        return (await this.r(key)).objectStore(key);
    }

    /** Shortcut to get the store of the given key in read and write */
    private async sw(key: StorageKey) {
        return (await this.w(key)).objectStore(key);
    }
    //#endregion

    //#region Generic utilities
    public async getAllData<T>(key: StorageKey, options: Options<T[]> = {}) {
        const store = await this.sr(key);

        return new Promise<T[]>((resolve, reject) => {
            const req = store.getAll() as IDBRequest<T[]>;
            req.onerror = () => {
                console.error(req.error);
                reject(req.error);
                options.onError?.(req.error);
            };
            req.onsuccess = () => {
                resolve(req.result);
                options.onSuccess?.(req.result);
            };
        });
    }

    public async getData<T, D extends IDBValidKey = number>(
        key: StorageKey,
        id: D,
        options: Options<T> = {},
    ) {
        const store = await this.sr(key);

        return new Promise<T | undefined>((resolve, reject) => {
            const req = store.get(id) as IDBRequest<T>;
            req.onerror = () => {
                console.error(req.error);
                reject(req.error);
                options.onError?.(req.error);
            };
            req.onsuccess = () => {
                resolve(req.result);
                options.onSuccess?.(req.result);
            };
        });
    }

    public async saveData<T, D extends IDBValidKey = number>(
        key: StorageKey,
        data: T,
        options: Options<D, T> = {},
    ) {
        if (options.transformBefore !== undefined) {
            data = options.transformBefore(data);
        }
        const store = await this.sw(key);
        const transaction = store.transaction;

        // if a field has teh same name as a value from the keyPath
        // it may override the autoIncrement, so remove them
        const { ...dataToSave } = data;
        if (store.autoIncrement && !Array.isArray(store.keyPath) && store.keyPath !== null) {
            delete (dataToSave as any)[store.keyPath];
        }

        return new Promise<D>((resolve, reject) => {
            const req = store.put(dataToSave);
            let generatedId: D;

            req.onsuccess = async () => {
                generatedId = req.result as D;
            };

            transaction.oncomplete = () => {
                resolve(generatedId);
                options.onSuccess?.(generatedId);
            };

            transaction.onabort = () => {
                const error = transaction.error ?? new Error('Transaction aborted');
                console.error(error);
                reject(error);
                options.onError?.(error);
            };
        });
    }

    public async updateData<T>(key: StorageKey, data: T, options: Options<void, T> = {}) {
        if (options.transformBefore !== undefined) {
            data = options.transformBefore(data);
        }

        const store = await this.sw(key);
        const transaction = store.transaction;

        return new Promise<void>((resolve, reject) => {
            const req = store.put(data);
            transaction.oncomplete = () => {
                resolve();
                options.onSuccess?.();
            };
            transaction.onabort = () => {
                const error = transaction.error ?? new Error('Transaction aborted');
                console.error(error);
                reject(error);
                options.onError?.(error);
            };
        });
    }

    public async deleteData(key: StorageKey, id: IDBValidKey, options: Options<void> = {}) {
        const store = await this.sw(key);
        const transaction = store.transaction;

        return new Promise<void>((resolve, reject) => {
            const req = store.delete(id);

            transaction.oncomplete = () => {
                resolve();
                options.onSuccess?.();
            };
            transaction.onabort = () => {
                const error = transaction.error ?? new Error('Transaction aborted');
                console.error(error);
                reject(error);
                options.onError?.(error);
            };
        });
    }
    //#endregion

    public override getStories() {
        return this.getAllData<IStory>(StorageKey.STORY);
    }

    public override getStory(id: number) {
        id = Number(id);
        return this.getData<IStory>(StorageKey.STORY, id);
    }

    public override saveStory(story: IStory) {
        return this.saveData<IStory>(StorageKey.STORY, story as IStory, {
            transformBefore(data) {
                data.created_date = Date.now();
                data.updated_date = data.created_date;
                return data;
            },
            onSuccess: () => {
                this.storiesUpdated.next();
            },
        });
    }

    public override updateStory(story: IStory) {
        return this.updateData<IStory>(StorageKey.STORY, story, {
            transformBefore(data) {
                data.updated_date = Date.now();
                return data;
            },
            onSuccess: () => {
                this.storiesUpdated.next();
            },
        });
    }

    public override deleteStory(story: IStory) {
        return this.deleteData(StorageKey.STORY, story.id, {
            onSuccess: () => {
                this.storiesUpdated.next();
            },
        });
    }
}

class ServerStorage extends StorageService {
    public override getStories() {
        return new Promise<IStory[]>((resolve, reject) => {
            reject();
        });
    }
    public override getStory(id: number): Promise<IStory> {
        return new Promise<IStory>((resolve, reject) => {
            reject();
        });
    }
    public override saveStory(story: IStory) {
        return new Promise<number>((resolve, reject) => {
            reject();
        });
    }
    public override updateStory(story: IStory) {
        return new Promise<void>((resolve, reject) => {
            reject();
        });
    }
    public override deleteStory(story: IStory) {
        return new Promise<void>((resolve, reject) => {
            reject();
        });
    }
}
