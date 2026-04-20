import type { City } from '../weather';
import type { ChangeEvent, FormEvent } from 'react';

type SearchBarProps = {
  value: City['name'];
  onChange: (value: City['name']) => void;
  onSubmit: () => void;
  disabled: boolean;
};

function SearchBar({ value, onChange, onSubmit, disabled }: SearchBarProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value);
  }

  return (
    <form className="row" onSubmit={handleSubmit}>
      <input
        className="field"
        type="text"
        value={value}
        onChange={handleChange}
        placeholder="Введите город"
        disabled={disabled}
      />
      <button className="btn" type="submit" disabled={disabled}>
        Найти
      </button>
    </form>
  );
}

export default SearchBar;
