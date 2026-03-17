import { describe, test, expectTypeOf } from 'vitest';
import type { DeepReadonly, PickedByType, EventHandlers } from './utility';

describe('Lab 6', () => {
  test('DeepReadonly', () => {
    type Obj = {
      a: string;
      b: {
        c: number;
        d: { e: boolean };
      };
    };
    type ReadonlyObj = DeepReadonly<Obj>;
    expectTypeOf<ReadonlyObj>().toMatchTypeOf<{
      readonly a: string;
      readonly b: {
        readonly c: number;
        readonly d: { readonly e: boolean };
      };
    }>();
    type IsReadonly = ReadonlyObj['b']['d']['e'];
    expectTypeOf<IsReadonly>().toEqualTypeOf<boolean>();
  });

  test('PickedByType', () => {
    type User = {
      id: number;
      name: string;
      age: number;
      isVerified: boolean;
    };
    type NumbersOnly = PickedByType<User, number>;
    
    expectTypeOf<NumbersOnly>().toEqualTypeOf<{
      id: number;
      age: number;
    }>();
    type StringsOnly = PickedByType<User, string>;
    expectTypeOf<StringsOnly>().toEqualTypeOf<{
      name: string;
    }>();
  });

  test('EventHandlers', () => {
    type Events = {
      click: MouseEvent;
      change: string;
      submit: { data: any };
    };
    type Handlers = EventHandlers<Events>;
    expectTypeOf<Handlers>().toEqualTypeOf<{
      onClick: (event: MouseEvent) => void;
      onChange: (event: string) => void;
      onSubmit: (event: { data: any }) => void;
    }>();
    expectTypeOf<Handlers['onClick']>().parameters.toMatchTypeOf<[MouseEvent]>();
    expectTypeOf<Handlers['onChange']>().returns.toEqualTypeOf<void>();
  });
});