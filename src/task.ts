
// Task 1: interface User
export  interface User{
    id: number,
    name: string,
    email?: string,
    isActive: boolean
}

export function createUser(id: number, name: string, email?: string, isActive?: boolean): User {
    let newUser : User = {
        id: id,
        name: name,
        isActive: isActive === undefined ? true : isActive
    };
    if (email !== undefined) {
        newUser.email = email;
    }
    
    return newUser;
}

// Task 2: interface Book
export interface Book {
    title: string,
    author: string,
    year?: number,
    genre: "fiction" | "non-fiction"
}

export function createBook(book: Book) : Book {
    return book;
}

// Task 3: func calculateArea
export function calculateArea(shape: 'circle', radius: number): number;
export function calculateArea(shape: 'square', side: number): number;
export function calculateArea(shape: 'circle' | 'square', value: number): number {
    if (shape === 'circle') {
        return Math.PI * (value * value);
    }
    return value * value;
}

// Task 4: type Status
export type Status = 'active' | 'inactive' | 'new';
export function getStatusColor(status: Status) : string {
    if (status === 'active') {
        return 'blue';
    } else if (status === 'inactive') {
        return 'gray';
    } else {
        return 'green';
    }
}

// Task 5: function type StringFormatter
export type StringFormatter = (str: string, uppercase?: boolean) => string;

export const retype: StringFormatter = (str, uppercase?) => {
    if (uppercase !== undefined && uppercase) {
        str = str.toUpperCase();
    } else {
        str = str.charAt(0).toUpperCase() + str.slice(1);
    }
    return str;
}

export const trimSpaces: StringFormatter = (str, uppercase?) => {
    str = str.trimEnd();
    str = str.trimStart();
    if (uppercase !== undefined && uppercase) {
        str = str.toUpperCase();
    }
    return str;
}


// Task 6: func getFirstElement<T>
export function getFirstElement<T>(arr: T[]): T | undefined {
    if (arr.length == 0) {
        return undefined;
    } 
    return arr[0];
}

// Task 7: interface HasId

export interface HasId {
    id: number
}

export function findById<T extends HasId>(items: T[], id:number): T | undefined {
    for (const el1 of items) {
        if (el1.id === id) {
            return el1;
        }        
    }
    return undefined
}