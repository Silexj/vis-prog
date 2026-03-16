import { describe, it, expectTypeOf } from 'vitest';
import { where, groupBy, having, sort, query } from './conveyor';

type User = { 
    id: number;
    name: string; 
    age: number; 
    city: string 
};

describe('Lab 5', () => {
  it('should compile with correct order', () => {
    const q = query<User>(
      where('name', 'Anna'),
      groupBy('city'),
      having(g => g.items.length > 1),
      sort('key')
    );
    expectTypeOf(q).toBeFunction();
  });

  it('not compile sort is before where', () => {
    query<User>(
      sort('age'),
      where('name', 'Oleg')
    );
  });

  it('not compile groupBy is after having', () => {
    query<User>(
      groupBy('city'),
      having(g => g.items.length > 0),
      groupBy('name')
    );
  });
});