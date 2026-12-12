import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type { User } from '../../api/types';
import { AccountMenu } from './AccountMenu';

const asha = { id: 1, name: 'Asha Rao', email: 'asha@example.com', role: 'user' as const };
const admin = { id: 2, name: 'Site Admin', email: 'admin@example.com', role: 'admin' as const };

const setup = (user: User = asha, onSignOut = vi.fn()) => {
  render(
    <MemoryRouter>
      <AccountMenu user={user} onSignOut={onSignOut} />
    </MemoryRouter>,
  );
  return onSignOut;
};

describe('AccountMenu', () => {
  it('is closed until the avatar is clicked, then shows who is signed in', async () => {
    setup();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Account menu' }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByText('Asha Rao')).toBeInTheDocument();
    expect(screen.getByText('asha@example.com')).toBeInTheDocument();
  });

  it('links to My bookings and signs out', async () => {
    const onSignOut = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Account menu' }));
    expect(screen.getByRole('menuitem', { name: 'My bookings' })).toHaveAttribute(
      'href',
      '/bookings',
    );
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('closes on Escape and on an outside click', async () => {
    setup();
    const trigger = screen.getByRole('button', { name: 'Account menu' });
    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    await userEvent.click(trigger);
    await userEvent.click(document.body);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('offers event management and an admin label only to admins', async () => {
    setup(admin);
    await userEvent.click(screen.getByRole('button', { name: 'Account menu' }));
    expect(screen.getByRole('menuitem', { name: 'Manage events' })).toHaveAttribute(
      'href',
      '/admin',
    );
    expect(screen.getByText('Admin')).toBeInTheDocument();
  });

  it('hides event management for regular users', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Account menu' }));
    expect(screen.queryByRole('menuitem', { name: 'Manage events' })).not.toBeInTheDocument();
  });
});
