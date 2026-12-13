import { Component, inject, Input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TextEditor } from '../../editor/text-editor/text-editor';
import { ReadMore } from '../../../shared/components/read-more/read-more';
import { IStory } from '../../../core/models/story';
import { StorageService } from '../../../core/services/storage';
import { MatCardModule } from '@angular/material/card';
import { RouterLink } from '@angular/router';
import { DialogService } from '../../../shared/dialog/services/dialog.service';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { cloneJSON } from '../../../../utils/json';

@Component({
    imports: [DatePipe, ReadMore, TextEditor, MatCardModule, RouterLink, MatIcon, MatIconButton],
    selector: 'app-story-preview',
    styleUrl: './story-preview.css',
    templateUrl: './story-preview.html',
})
export class StoryPreview {
    private storage: StorageService = inject(StorageService);
    private dialog: DialogService = inject(DialogService);

    @Input({ required: true }) story!: IStory;

    public duplicate() {
        const dup = cloneJSON(this.story);
        if (dup === undefined) {
            // should not happen
            return;
        }

        this.storage.saveStory(dup);
    }

    public delete() {
        this.dialog
            .confirm(
                'Are you sure you want to delete this story? This action is irreversible.',
                `Deleting "${this.story.name}" story`,
            )
            .subscribe((confirmation) => {
                if (confirmation !== true) return;
                this.storage.deleteStory(this.story);
            });
    }
}
