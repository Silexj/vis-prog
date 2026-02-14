import { it, describe, expect, beforeAll, beforeEach, afterAll, afterEach } from 'vitest';
import { concat } from './example'

describe('test', () => {
    it('test contactinating', 
        () => {
            expect(concat("a", "b")).toBe("ab");
        }
    )
})