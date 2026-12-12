import { useState, type FormEvent } from 'react';
import type { EventItem } from '../../api/types';
import { Button } from '../../components/ui/Button';
import { TextField } from '../../components/ui/Field';
import { FormError } from '../../components/ui/feedback';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';
import { errorMessage } from '../../lib/errors';
import { pluralize } from '../../lib/format';
import { useAddSeats } from './hooks';

export function AddSeatsModal({ event, onClose }: { event: EventItem; onClose: () => void }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string>();
  const toast = useToast();
  const addSeats = useAddSeats(event.id);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const seats = Number(value);
    if (value === '' || !Number.isInteger(seats) || seats < 1) {
      setError('Enter a whole number of at least 1');
      return;
    }
    setError(undefined);
    addSeats.mutate(seats, {
      onSuccess: () => {
        toast.success(`Added ${pluralize(seats, 'seat')} to ${event.name}.`);
        onClose();
      },
    });
  };

  return (
    <Modal title="Add seats" onClose={onClose} width="sm">
      <form onSubmit={submit} noValidate className="space-y-4">
        <p className="text-sm text-ink-soft">
          <strong className="text-ink">{event.name}</strong> currently has {event.seatsAvailable} of{' '}
          {event.seatsTotal} seats available.
        </p>
        {addSeats.error && <FormError message={errorMessage(addSeats.error)} />}
        <TextField
          label="Seats to add"
          type="number"
          min={1}
          step={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          error={error}
        />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="accent" loading={addSeats.isPending}>
            Add seats
          </Button>
        </div>
      </form>
    </Modal>
  );
}
