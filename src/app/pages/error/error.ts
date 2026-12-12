import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

export enum ErrorType {
    NotFound,
    Forbidden,

    Unknown,
}

@Component({
    imports: [RouterLink],
    selector: 'app-error',
    styleUrl: './error.css',
    templateUrl: './error.html',
})
export class Error {
    private route = inject(ActivatedRoute);

    code: ErrorType = ErrorType.Unknown;

    constructor() {
        this.route.data.subscribe((value) => {
            this.code = value['code'];
        });
    }
}
