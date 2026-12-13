import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterLinkWithHref } from '@angular/router';
import { Footer } from './layout/footer/footer';
import { MatIcon } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

interface NavItem {
    icon: string;
    text: string;
    link: string | string[];
}

@Component({
    selector: 'app-root',
    imports: [RouterOutlet, Footer, MatIcon, MatButtonModule, RouterLinkWithHref],
    templateUrl: './app.html',
    styleUrl: './app.css',
})
export class App {
    readonly collapsed = signal(false);

    readonly navItems: NavItem[] = [
        {
            icon: 'home',
            text: 'Home',
            link: '',
        },
    ];
}
