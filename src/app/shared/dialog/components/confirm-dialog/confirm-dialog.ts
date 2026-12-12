import { Component, inject } from '@angular/core';
import { DIALOG_DATA } from '@angular/cdk/dialog';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

export interface ConfirmDialogData {
    title: string;
    message: string;
    cancel: string;
    confirm: string;
}

@Component({
    imports: [MatDialogModule, MatButtonModule],
    selector: 'app-confirm-dialog',
    styleUrl: './confirm-dialog.css',
    templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
    readonly data = inject<ConfirmDialogData>(DIALOG_DATA);

    private readonly dialogRef = inject<MatDialogRef<ConfirmDialog, boolean>>(MatDialogRef);

    confirm(): void {
        this.dialogRef.close(true);
    }

    cancel(): void {
        this.dialogRef.close(false);
    }
}
