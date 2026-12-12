import { useState, type FormEvent } from 'react';
import { CATEGORIES, type Category, type EventItem } from '../../api/types';
import { ApiError } from '../../api/client';
import { Button } from '../../components/ui/Button';
import { SelectField, TextAreaField, TextField } from '../../components/ui/Field';
import { FormError } from '../../components/ui/feedback';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';
import { errorMessage, fieldErrors } from '../../lib/errors';
import { capitalize, toDateTimeLocal } from '../../lib/format';
import { useCreateEvent, useUpdateEvent } from './hooks';

interface FormState {
  code: string;
  name: string;
  venue: string;
  category: Category;
  startsAt: string;
  price: string;
  seats: string;
  description: string;
}

type Errors = Partial<Record<keyof FormState, string>>;

const initialState = (event?: EventItem): FormState => ({
  code: event?.code ?? '',
  name: event?.name ?? '',
  venue: event?.venue ?? '',
  category: event?.category ?? 'concert',
  startsAt: event ? toDateTimeLocal(event.startsAt) : '',
  price: event ? String(event.price) : '',
  seats: '',
  description: event?.description ?? '',
});

export function validateEventForm(form: FormState, isNew: boolean): Errors {
  const errors: Errors = {};
  if (!form.code.trim()) errors.code = 'Enter a unique event code';
  if (!form.name.trim()) errors.name = 'Enter a name';
  if (!form.venue.trim()) errors.venue = 'Enter a venue';
  if (!form.startsAt) errors.startsAt = 'Choose a date and time';
  const price = Number(form.price);
  if (form.price === '' || Number.isNaN(price) || price < 0)
    errors.price = 'Enter a price of 0 or more';
  else if (Math.abs(price * 100 - Math.round(price * 100)) > 1e-6)
    errors.price = 'Use at most two decimal places';
  if (isNew) {
    const seats = Number(form.seats);
    if (form.seats === '' || !Number.isInteger(seats) || seats < 0)
      errors.seats = 'Enter a whole number of seats';
  }
  return errors;
}

export function EventFormModal({ event, onClose }: { event?: EventItem; onClose: () => void }) {
  const isNew = !event;
  const toast = useToast();
  const create = useCreateEvent();
  const update = useUpdateEvent(event?.id ?? 0);
  const mutation = isNew ? create : update;

  const [form, setForm] = useState(() => initialState(event));
  const [errors, setErrors] = useState<Errors>({});

  const bind = (key: keyof FormState) => ({
    value: form[key],
    error: errors[key],
    onChange: (e: { target: { value: string } }) =>
      setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validateEventForm(form, isNew);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const details = {
      code: form.code.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      description: form.description.trim(),
      startsAt: new Date(form.startsAt).toISOString(),
      price: Number(form.price),
    };
    const onError = (error: unknown) => {
      if (error instanceof ApiError && error.code === 'EVENT_CODE_TAKEN') {
        setErrors({ code: error.message });
      } else {
        setErrors(fieldErrors(error) as Errors);
      }
    };
    const onSuccess = () => {
      toast.success(isNew ? `Created ${details.name}.` : `Saved changes to ${details.name}.`);
      onClose();
    };

    if (isNew) create.mutate({ ...details, seats: Number(form.seats) }, { onSuccess, onError });
    else update.mutate(details, { onSuccess, onError });
  };

  const hasFieldErrors = Object.keys(errors).length > 0;

  return (
    <Modal title={isNew ? 'New event' : 'Edit event'} onClose={onClose} width="lg">
      <form onSubmit={submit} noValidate className="space-y-4">
        {mutation.error && !hasFieldErrors && <FormError message={errorMessage(mutation.error)} />}
        {mutation.error &&
          hasFieldErrors &&
          Object.keys(fieldErrors(mutation.error)).length === 0 && (
            <FormError message={errorMessage(mutation.error)} />
          )}
        <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
          <TextField label="Event code" {...bind('code')} />
          <TextField label="Name" {...bind('name')} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Venue" {...bind('venue')} />
          <SelectField label="Category" {...bind('category')}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {capitalize(c)}
              </option>
            ))}
          </SelectField>
        </div>
        <div className={`grid gap-4 ${isNew ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
          <TextField label="Starts" type="datetime-local" {...bind('startsAt')} />
          <TextField
            label="Ticket price ($)"
            type="number"
            min={0}
            step="0.01"
            inputMode="decimal"
            {...bind('price')}
          />
          {isNew && <TextField label="Seats" type="number" min={0} step={1} {...bind('seats')} />}
        </div>
        <TextAreaField label="Description" {...bind('description')} />
        {!isNew && (
          <p className="text-xs text-ink-muted">
            Changing the price only affects future bookings. To change capacity, use “Add seats”.
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="accent" loading={mutation.isPending}>
            {isNew ? 'Create event' : 'Save changes'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
