import { Component, inject, signal, WritableSignal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Storage } from '../../../services/storage';
import { IStory } from '../../../templates/data';
import { add_title_suffix } from '../../app.routes';
import { Title } from '@angular/platform-browser';
import { DATE_PIPE_DEFAULT_OPTIONS, DatePipe } from '@angular/common';
import { TextEditor } from '../../components/text-editor/text-editor';

@Component({
    imports: [DatePipe, TextEditor],
    selector: 'app-story',
    styleUrl: './story.css',
    templateUrl: './story.html',
    providers: [{ provide: DATE_PIPE_DEFAULT_OPTIONS, useValue: { dateFormat: 'shortDate' } }],
})
export class Story {
    private readonly route = inject(ActivatedRoute);
    private readonly storage = inject(Storage);
    private readonly title = inject(Title);

    story: WritableSignal<IStory | undefined> = signal(undefined);

    constructor() {
        this.route.params.subscribe((value) => {
            this.story.set(this.storage.getStories().find((s) => s.id == value['id']));

            if (this.story() === undefined) return;

            this.title.setTitle(add_title_suffix(this.story()!.name));
        });
    }
}
