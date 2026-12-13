import { AfterViewInit, Component, inject, signal, WritableSignal } from '@angular/core';
import { DATE_PIPE_DEFAULT_OPTIONS } from '@angular/common';
import { StoryPreview } from '../../features/stories/story-preview/story-preview';
import { MatIcon } from '@angular/material/icon';
import { IStory } from '../../core/models/story';
import { StorageService, StorageContext } from '../../core/services/storage';

@Component({
    imports: [StoryPreview, MatIcon],
    selector: 'app-home',
    styleUrl: './home.css',
    templateUrl: './home.html',
    providers: [{ provide: DATE_PIPE_DEFAULT_OPTIONS, useValue: { dateFormat: 'shortDate' } }],
})
export class Home implements AfterViewInit {
    private storage: StorageService = inject(StorageService);

    public stories: WritableSignal<IStory[]> = signal<IStory[]>([]);

    constructor() {
        this.storage.storiesUpdated.subscribe(() => {
            this.getStories();
        });
    }

    private getStories() {
        this.storage.getStories().then((s) => {
            this.stories.set(s);
        });
    }

    ngAfterViewInit(): void {
        this.getStories();
    }

    public storageContextDisplay(): string {
        return this.storage.context == StorageContext.WEB ? 'locally' : 'online';
    }

    public async createStory() {
        await this.storage.saveStory({
            id: -1,
            name: 'Test',
            description: '# Test story\n*L1*\nL2\nL3\nL4\n**End**',
            created_date: 0,
            updated_date: 0,
            notes: { characters: [], places: [] },
            chapters: [],
        });
    }
}
