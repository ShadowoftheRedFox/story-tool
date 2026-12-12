import { AfterViewInit, Component, inject, signal, WritableSignal } from '@angular/core';
import { DATE_PIPE_DEFAULT_OPTIONS } from '@angular/common';
import { StoryPreview } from '../../features/stories/story-preview/story-preview';
import { MatIcon } from '@angular/material/icon';
import { IStory } from '../../core/models/data';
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
        this.storage.storiesUpdated.subscribe((stories) => {
            this.stories.set(stories);
        });
    }

    ngAfterViewInit(): void {
        this.stories.set(this.storage.getStories());
    }

    public storageContextDisplay(): string {
        return this.storage.context == StorageContext.WEB ? 'locally' : 'online';
    }

    public createStory() {
        this.storage.saveStory({
            id: 0,
            name: 'Test',
            description: 'Test story\nL1\nL2\nL3\nL4\nEnd',
            created_date: Date.now(),
            updated_date: Date.now(),
            chapters: [],
            characters: [],
            places: [],
        });
    }
}
