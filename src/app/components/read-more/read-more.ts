import { AfterViewInit, Component, ElementRef, Input, OnDestroy, ViewChild } from '@angular/core';

interface NativeElement<T extends HTMLElement> {
    nativeElement: T;
}

@Component({
    imports: [],
    selector: 'app-read-more',
    styleUrl: './read-more.css',
    templateUrl: './read-more.html',
})
export class ReadMore implements AfterViewInit, OnDestroy {
    @Input() max_lines: number = 3;
    @ViewChild('content') content!: NativeElement<HTMLElement>;

    expanded = false;
    is_overflowing = false;

    private resizeObserver?: ResizeObserver;

    ngAfterViewInit(): void {
        this.checkOverflow();

        this.resizeObserver = new ResizeObserver(() => {
            this.checkOverflow();
        });

        this.resizeObserver.observe(this.content.nativeElement);
    }

    ngOnDestroy(): void {
        this.resizeObserver?.disconnect();
    }

    toggle(): void {
        this.expanded = !this.expanded;
    }

    private checkOverflow(): void {
        const element = this.content.nativeElement;

        this.is_overflowing = element.scrollHeight > element.clientHeight + 1;
    }
}
