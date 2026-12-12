import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StoryPreview } from './story-preview';

describe('StoryPreview', () => {
    let component: StoryPreview;
    let fixture: ComponentFixture<StoryPreview>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [StoryPreview],
        }).compileComponents();

        fixture = TestBed.createComponent(StoryPreview);
        component = fixture.componentInstance;
        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
