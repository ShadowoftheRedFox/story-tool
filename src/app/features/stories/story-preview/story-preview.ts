import { Component, inject, Input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TextEditor } from '../../editor/text-editor/text-editor';
import { ReadMore } from '../../../shared/components/read-more/read-more';
import { IStory } from '../../../core/models/data';
import { Storage } from '../../../core/services/storage';
import { CardItem } from '../../../shared/components/card-item/card-item';

@Component({
    imports: [DatePipe, ReadMore, TextEditor, CardItem],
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
