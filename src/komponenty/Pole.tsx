// Pole formularza z etykietą i komunikatem pod spodem.
import type { InputHTMLAttributes } from 'react';

export function Pole({
  id,
  etykieta,
  blad,
  ...pole
}: InputHTMLAttributes<HTMLInputElement> & { id: string; etykieta: string; blad?: string }) {
  return (
    <div className="pole">
      <label htmlFor={id}>{etykieta}</label>
      <input
        id={id}
        name={id}
        aria-invalid={blad ? true : undefined}
        aria-describedby={blad ? `${id}-blad` : undefined}
        {...pole}
      />
      {blad && (
        <p id={`${id}-blad`} className="blad-pola" role="alert">
          {blad}
        </p>
      )}
    </div>
  );
}
