import { inject, Service } from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { Observable } from 'rxjs';
import { ComponentType } from '@angular/cdk/overlay';
import { ConfirmDialog, ConfirmDialogData } from '../components/confirm-dialog/confirm-dialog';
import { MatDialog } from '@angular/material/dialog';

export interface AppDialogConfig<D = unknown> {
    title?: string;
    width?: string;
    data?: D;
}

// @Injectable({ providedIn: 'root' })
@Service()
export class DialogService {
    private readonly dialog = inject(MatDialog);

    open<C, R, D>(
        component: ComponentType<C>,
        config: AppDialogConfig<D> = {},
    ): Observable<R | undefined> {
        const ref = this.dialog.open<C, D, R>(component, {
            width: config.width ?? '500px',
            maxWidth: '95vw',
            data: config.data,
            ariaLabel: config.title ?? 'Dialog',
            hasBackdrop: true,
            closeOnNavigation: true,
        });

        return ref.afterClosed();
    }

    confirm(
        message: string,
        title = 'Confirmation',
        confirm = 'Confirm',
        cancel = 'Cancel',
    ): Observable<boolean | undefined> {
        return this.open<ConfirmDialog, boolean, ConfirmDialogData>(ConfirmDialog, {
            title,
            data: { message, title, confirm, cancel },
        });
    }
}
