import { EventEmitter, Service } from '@angular/core';
import { IStory } from '../models/data';

enum StorageKey {
    STORY = 'story',
}

export enum StorageContext {
    WEB,
    SERVER,
}

const STORAGE_CONTEXT: StorageContext = (() => {
    return StorageContext.WEB;
})();

@Service({
    factory: () =>
        STORAGE_CONTEXT == StorageContext.WEB ? new LocalStorage() : new ServerStorage(),
})
export abstract class StorageService {
    public storiesUpdated = new EventEmitter<IStory[]>();

    public abstract getStories(): IStory[];
    public abstract saveStory(story: IStory): void;
    public abstract deleteStory(story: IStory): void;

    public get context(): StorageContext {
        return STORAGE_CONTEXT;
    }
}

class LocalStorage extends StorageService {
    private getKey<T>(key: StorageKey): T | null {
        return localStorage.getItem(key) as T | null;
    }

    private setKey<T extends string>(key: StorageKey, value: T) {
        localStorage.setItem(key, value);
    }

    private hasKey<T>(key: StorageKey): boolean {
        return this.getKey<unknown>(key) != null;
    }

    private removeKey(key: StorageKey) {
        localStorage.removeItem(key);
    }

    private tryParse<T>(
        value: string,
        defaultValue: T,
        callback: ((e: unknown) => void) | undefined = undefined,
    ): T {
        try {
            return JSON.parse(value);
        } catch (e) {
            if (callback != undefined) callback(e);
            return defaultValue;
        }
    }

    private saveStories(stories: IStory[]) {
        this.setKey(StorageKey.STORY, JSON.stringify(stories));
        this.storiesUpdated.emit(stories);
    }

    public override getStories(): IStory[] {
        if (!this.hasKey(StorageKey.STORY)) return [];
        return this.tryParse<IStory[]>(this.getKey(StorageKey.STORY)!, []);
    }

    public override saveStory(story: IStory): void {
        const stories: IStory[] = this.getStories().filter((s) => s.id != story.id);
        stories.push(story);

        this.saveStories(stories);
    }

    public override deleteStory(story: IStory): void {
        this.saveStories(this.getStories().filter((s) => s.id != story.id));
    }
}

class ServerStorage extends StorageService {
    public override getStories(): IStory[] {
        return [];
    }
    public override saveStory(story: IStory): void {}
    public override deleteStory(story: IStory): void {}
}
