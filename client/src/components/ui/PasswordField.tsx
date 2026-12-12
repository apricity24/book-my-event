import { Eye, EyeOff } from 'lucide-react';
import { useState, type InputHTMLAttributes, type KeyboardEvent } from 'react';
import { border, control, FieldShell } from './Field';

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
}

/** A deliberately simple heuristic: length plus how many character classes are mixed. */
export function passwordStrength(password: string): PasswordStrength {
  if (!password) return { score: 0, label: '' };
  if (password.length < 8) return { score: 1, label: 'Too short' };
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(password)).length;
  if (classes >= 4 && password.length >= 12) return { score: 4, label: 'Strong' };
  if (classes >= 3) return { score: 3, label: 'Good' };
  if (classes === 2) return { score: 2, label: 'Fair' };
  return { score: 1, label: 'Weak' };
}

const STRENGTH_COLOURS = ['', 'bg-ember', 'bg-amber-500', 'bg-moss/70', 'bg-moss'];

interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  error?: string;
  hint?: string;
  showStrength?: boolean;
}

export function PasswordField({
  label,
  error,
  hint,
  showStrength = false,
  className = '',
  value,
  defaultValue,
  onChange,
  onKeyDown,
  onKeyUp,
  onBlur,
  ...rest
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [typed, setTyped] = useState(String(defaultValue ?? ''));
  const current = value === undefined ? typed : String(value);
  const strength = passwordStrength(current);

  const trackCaps = (event: KeyboardEvent<HTMLInputElement>) =>
    setCapsLock(event.getModifierState?.('CapsLock') ?? false);

  return (
    <FieldShell label={label} error={error} hint={hint}>
      {({ id, describedBy, invalid }) => (
        <>
          <div className="relative">
            <input
              id={id}
              type={visible ? 'text' : 'password'}
              aria-invalid={invalid}
              aria-describedby={describedBy}
              className={`${control} h-10 pr-11 ${border(invalid)} ${className}`}
              value={value}
              defaultValue={defaultValue}
              onChange={(event) => {
                setTyped(event.target.value);
                onChange?.(event);
              }}
              onKeyDown={(event) => {
                trackCaps(event);
                onKeyDown?.(event);
              }}
              onKeyUp={(event) => {
                trackCaps(event);
                onKeyUp?.(event);
              }}
              onBlur={(event) => {
                setCapsLock(false);
                onBlur?.(event);
              }}
              {...rest}
            />
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              aria-label={visible ? 'Hide password' : 'Show password'}
              aria-pressed={visible}
              className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-md text-ink-muted transition-colors hover:bg-sunken hover:text-ink focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:outline-none"
            >
              {visible ? (
                <EyeOff className="size-4" aria-hidden />
              ) : (
                <Eye className="size-4" aria-hidden />
              )}
            </button>
          </div>
          {capsLock && (
            <p className="text-xs font-medium text-amber-700" role="status">
              Caps Lock is on
            </p>
          )}
          {showStrength && current && (
            <div className="flex items-center gap-3 pt-0.5">
              <div
                role="meter"
                aria-label="Password strength"
                aria-valuemin={0}
                aria-valuemax={4}
                aria-valuenow={strength.score}
                aria-valuetext={strength.label}
                className="grid flex-1 grid-cols-4 gap-1"
              >
                {[1, 2, 3, 4].map((step) => (
                  <span
                    key={step}
                    className={`h-1 rounded-full ${step <= strength.score ? STRENGTH_COLOURS[strength.score] : 'bg-line'}`}
                  />
                ))}
              </div>
              <span className="w-16 text-right text-xs text-ink-muted">{strength.label}</span>
            </div>
          )}
        </>
      )}
    </FieldShell>
  );
}
