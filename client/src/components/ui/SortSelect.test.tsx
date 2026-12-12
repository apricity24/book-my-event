import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { SortSelect } from './SortSelect';

const OPTIONS = [
  { value: 'date', label: 'Soonest first' },
  { value: 'asc', label: 'Price: low to high' },
  { value: 'desc', label: 'Price: high to low' },
];

function Harness() {
  const [value, setValue] = useState('date');
  return <SortSelect label="Sort by" value={value} options={OPTIONS} onChange={setValue} />;
}

describe('SortSelect', () => {
  it('shows the current choice and opens a listbox of options', async () => {
    render(<Harness />);
    const trigger = screen.getByRole('button', { name: /Sort by/ });
    expect(trigger).toHaveTextContent('Soonest first');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    await userEvent.click(trigger);
    expect(screen.getAllByRole('option')).toHaveLength(3);
    expect(screen.getByRole('option', { name: 'Soonest first' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('selects an option, updates the label and closes', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: /Sort by/ }));
    await userEvent.click(screen.getByRole('option', { name: 'Price: low to high' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sort by/ })).toHaveTextContent('Price: low to high');
  });

  it('supports the keyboard: arrows, Enter and Escape', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: /Sort by/ }));
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(screen.getByRole('button', { name: /Sort by/ })).toHaveTextContent('Price: high to low');

    await userEvent.click(screen.getByRole('button', { name: /Sort by/ }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('closes on an outside click', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: /Sort by/ }));
    await userEvent.click(document.body);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});
