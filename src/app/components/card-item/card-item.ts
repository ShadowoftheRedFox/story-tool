import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { Router } from '@angular/router';

export interface ICardOption {
    edit_link: unknown[];
}

@Component({
    imports: [],
    selector: 'app-card-item',
    styleUrl: './card-item.css',
    templateUrl: './card-item.html',
})
export class CardItem {
    private router: Router = inject(Router);

    @Input() is_editable: boolean = true;
    @Input() is_deletable: boolean = true;
    @Input() options: Partial<ICardOption> = {};

    @Output() delete = new EventEmitter<void>();
    @Output() edit = new EventEmitter<void>();

    on_edit() {
        if (this.options.edit_link !== undefined) {
            this.router.navigate(this.options.edit_link);
        }
        this.edit.emit();
    }

    on_delete() {
        this.delete.emit();
    }
}
