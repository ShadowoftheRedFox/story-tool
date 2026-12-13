import { AfterViewInit, Component, inject, signal, WritableSignal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { DATE_PIPE_DEFAULT_OPTIONS, DatePipe } from '@angular/common';
import { TextEditor } from '../../editor/text-editor/text-editor';
import { IStory } from '../../../core/models/story';
import { StorageService } from '../../../core/services/storage';
import { add_title_suffix } from '../../../app.routes';

interface NotesValue {
    name: string;
    content: unknown;
}

@Component({
    imports: [DatePipe, TextEditor],
    selector: 'app-story',
    styleUrl: './story.css',
    templateUrl: './story.html',
    providers: [{ provide: DATE_PIPE_DEFAULT_OPTIONS, useValue: { dateFormat: 'shortDate' } }],
})
export class Story implements AfterViewInit {
    private readonly route = inject(ActivatedRoute);
    private readonly storage = inject(StorageService);
    private readonly title = inject(Title);

    story: WritableSignal<IStory | undefined> = signal(undefined);

    constructor() {
        this.route.params.subscribe((value) => {
            this.storage.getStory(value['id']).then((s) => {
                this.story.set(s);
                this.ngAfterViewInit();
            });
        });
    }

    ngAfterViewInit(): void {
        if (this.story() === undefined) return;
        this.title.setTitle(add_title_suffix(`Story "${this.story()!.name}"`));
    }

    getNotes(): NotesValue[] {
        const story = this.story();
        if (story === undefined) return [];

        const result: NotesValue[] = [];
        Object.entries(story.notes).forEach((e) => {
            result.push({ name: e[0], content: e[1] });
        });
        return result;
    }
}
