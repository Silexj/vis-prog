import { it, describe, expect } from 'vitest';
import { 
    createUser, 
    createBook, 
    calculateArea, 
    getStatusColor, 
    retype, 
    trimSpaces, 
    getFirstElement, 
    findById,
    Book,
    User
} from "./task";

describe('Task 1', () => {
    it('should create user with all fields provided', () => {
        const user = createUser(1, "Alex", "alex@example.com", false);
        expect(user).toStrictEqual({ id: 1, name: "Alex", email: "alex@example.com", isActive: false });
    });

    it('should use default value for isActive and handle missing email', () => {
        const user = createUser(2, "John");
        expect(user.isActive).toBe(true);
        expect(user.email).toBeUndefined();
    });
});

describe('Task 2', () => {
    it('should return book with all fields', () => {
        const book: Book = { title: "War and Piece", author: "Lev Tolstoy", year: 1869, genre: "fiction" };
        expect(createBook(book)).toStrictEqual(book);
    });

    it('should return book without optional year', () => {
        const book: Book = { title: "Clean Code", author: "Robert Martin", genre: "non-fiction" };
        const result = createBook(book);
        expect(result.year).toBeUndefined();
        expect(result).toStrictEqual(book);
    });
});

describe('Task 3', () => {
    it('should calculate circle area', () => {
        const radius = 10;
        const expected = Math.PI * radius * radius;
        expect(calculateArea('circle', radius)).toBeCloseTo(expected);
    });

    it('should calculate square area', () => {
        expect(calculateArea('square', 5)).toBe(25);
    });
});

describe('Task 4', () => {
    it('should return correct colors for statuses', () => {
        expect(getStatusColor('active')).toBe('blue'); 
        expect(getStatusColor('inactive')).toBe('gray');
        expect(getStatusColor('new')).toBe('green');
    });
});

describe('Task 5', () => {
    describe('retype', () => {
        it('should capitalize first letter by default', () => {
            expect(retype("hello")).toBe("Hello");
        });
        it('should uppercase whole string if flag is true', () => {
            expect(retype("hello", true)).toBe("HELLO");
        });
    });

    describe('trimSpaces', () => {
        it('should trim spaces', () => {
            expect(trimSpaces("  hello  ")).toBe("hello");
        });
        it('should trim and uppercase if flag is true', () => {
            expect(trimSpaces("  world  ", true)).toBe("WORLD");
        });
    });
});

describe('Task 6', () => {
    it('should work with number arrays', () => {
        expect(getFirstElement([10, 20, 30])).toBe(10);
    });

    it('should work with string arrays', () => {
        expect(getFirstElement(["a", "b"])).toBe("a");
    });

    it('should return undefined for empty array', () => {
        expect(getFirstElement([])).toBeUndefined();
    });
});

describe('Task 7', () => {
    const data = [
        { id: 10, name: "Alice" },
        { id: 20, name: "Bob" }
    ];

    it('should find object by id property', () => {
        
        const result = findById(data, 10);
        expect(result).toEqual({ id: 10, name: "Alice" });
    });

    it('should return undefined if id not found', () => {
        expect(findById(data, 99)).toBeUndefined();
    });
});