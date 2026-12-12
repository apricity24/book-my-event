import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { PasswordField, passwordStrength } from './PasswordField';

describe('PasswordField', () => {
  it('hides the password by default and reveals it on demand', async () => {
    render(<PasswordField label="Password" defaultValue="secret-123" />);
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');

    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');

    await userEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(input).toHaveAttribute('type', 'password');
  });

  it('warns when caps lock is on', async () => {
    render(<PasswordField label="Password" />);
    const input = screen.getByLabelText('Password');
    await userEvent.click(input);
    await userEvent.keyboard('{CapsLock}');
    input.dispatchEvent(
      Object.assign(new KeyboardEvent('keydown', { key: 'A', bubbles: true }), {
        getModifierState: (key: string) => key === 'CapsLock',
      }),
    );
    expect(await screen.findByText('Caps Lock is on')).toBeInTheDocument();
  });

  it('shows a strength meter only when asked', () => {
    const { rerender } = render(<PasswordField label="Password" defaultValue="abc" />);
    expect(screen.queryByRole('meter')).not.toBeInTheDocument();
    rerender(<PasswordField label="Password" showStrength defaultValue="abc" />);
    expect(screen.getByRole('meter', { name: 'Password strength' })).toBeInTheDocument();
  });
});

describe('passwordStrength', () => {
  it('scores weak, fair, good and strong passwords', () => {
    expect(passwordStrength('').score).toBe(0);
    expect(passwordStrength('abc').label).toBe('Too short');
    expect(passwordStrength('abcdefgh').label).toBe('Weak');
    expect(passwordStrength('abcdefgh1').label).toBe('Fair');
    expect(passwordStrength('Abcdefgh1').label).toBe('Good');
    expect(passwordStrength('Abcdefgh1!xyz').label).toBe('Strong');
  });
});
