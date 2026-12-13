export interface IChapter {
    order: number;
    name: string;
    text: string;
}

export interface IDescribeable {
    id: number;
    name: string;
    notes: { [key: string]: unknown };
}

// TODO tags

export interface IStory extends IDescribeable {
    id: number;
    name: string;
    description: string;
    created_date: number;
    updated_date: number;

    chapters: IChapter[];

    notes: {};
}
