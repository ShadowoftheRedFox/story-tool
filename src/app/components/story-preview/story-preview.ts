import { Component, inject, Input } from '@angular/core';
import { IStory } from '../../../templates/data';
import { DatePipe } from '@angular/common';
import { CardItem } from '../card-item/card-item';
import { Storage } from '../../../services/storage';
import { ReadMore } from '../read-more/read-more';
import { TextEditor } from '../text-editor/text-editor';

@Component({
    imports: [DatePipe, CardItem, ReadMore, TextEditor],
    selector: 'app-story-preview',
    styleUrl: './story-preview.css',
    templateUrl: './story-preview.html',
})
export class StoryPreview {
    private storage: Storage = inject(Storage);

    @Input({ required: true }) story!: IStory;

    public deleteStory() {
        if (!confirm('Delete story? This action is irreversible.')) return;

        this.storage.deleteStory(this.story);
    }
}
