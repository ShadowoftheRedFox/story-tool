import { Component, inject, Input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TextEditor } from '../../editor/text-editor/text-editor';
import { ReadMore } from '../../../shared/components/read-more/read-more';
import { IStory } from '../../../core/models/data';
import { StorageService } from '../../../core/services/storage';
import { MatCardModule } from '@angular/material/card';
import { RouterLink } from '@angular/router';
import { DialogService } from '../../../shared/dialog/services/dialog.service';
import { MatAnchor } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';

@Component({
    imports: [DatePipe, ReadMore, TextEditor, MatCardModule, RouterLink, MatAnchor, MatIcon],
    selector: 'app-story-preview',
    styleUrl: './story-preview.css',
    templateUrl: './story-preview.html',
})
export class StoryPreview {
    private storage: StorageService = inject(StorageService);
    private dialog: DialogService = inject(DialogService);

    @Input({ required: true }) story!: IStory;

    public deleteStory() {
        this.dialog
            .confirm(
                'Are you sure you want to delete this story? This action is irreversible.',
                `Deleting "${this.story.name}" story`,
            )
            .subscribe((confirmation) => {
                if (confirmation !== true) return;
                console.log(confirmation);
                this.storage.deleteStory(this.story);
            });
    }
}
