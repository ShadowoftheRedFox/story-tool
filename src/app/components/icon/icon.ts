import { Component, Input } from '@angular/core';

@Component({
    imports: [],
    selector: 'app-icon',
    styleUrl: './icon.css',
    templateUrl: './icon.html',
})
export class Icon {
    @Input({ required: true }) name: string = '';
}
