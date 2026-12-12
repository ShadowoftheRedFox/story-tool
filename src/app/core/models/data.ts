export interface IChapter {
    order: number;
    name: string;
    text: string;
}

export interface IDescribeable {
    id: number;
    name: string;
    fields: { [key: string]: string };
}

export interface ICharacter extends IDescribeable {}

export interface IPlace extends IDescribeable {}

// TODO tags

export interface IStory {
    id: number;
    name: string;
    description: string;
    created_date: number;
    updated_date: number;

    chapters: IChapter[];
    characters: ICharacter[];
    places: IPlace[];
}
