import { Component, Input } from '@angular/core';

@Component({
    imports: [],
    selector: 'app-text-editor',
    styleUrl: './text-editor.css',
    templateUrl: './text-editor.html',
})
export class TextEditor {
    // @Input({ required: true }) text!: string;
    @Input() show_comment: boolean = true;
    @Input() show_editor: boolean = true;
    @Input() show_symbols: boolean = true;
}
