import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Error, ErrorType } from './pages/error/error';
import { Story } from './features/stories/story/story';
import { environment } from '../environments/environment';

export const SITE_NAME = environment.SITE_TITLE_NAME;
const SUFFIX = ' - ' + SITE_NAME;

function as(prefix: string): string {
    return prefix + SUFFIX;
}
export const add_title_suffix = as;

export const routes: Routes = [
    {
        path: '',
        component: Home,
        title: as('Home'),
    },
    {
        // TODO make the ID work
        // TODO set title to the story name
        path: 'story/:id',
        component: Story,
        title: as('Story'),
    },
    {
        path: '**',
        component: Error,
        title: as('404 Not found'),
        data: {
            code: ErrorType.NotFound,
        },
    },
];
