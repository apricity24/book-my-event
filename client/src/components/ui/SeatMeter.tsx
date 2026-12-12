interface SeatMeterProps {
  total: number;
  available: number;
}

/** A thin bar showing how much of an event's capacity is already booked. */
export function SeatMeter({ total, available }: SeatMeterProps) {
  const booked = total === 0 ? 100 : Math.round(((total - available) / total) * 100);
  const nearlyFull = available > 0 && booked >= 85;
  return (
    <div
      role="meter"
      aria-label="Tickets booked"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={booked}
      aria-valuetext={`${booked}% booked`}
      className="h-1 w-full overflow-hidden rounded-full bg-sunken"
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ${nearlyFull || available === 0 ? 'bg-ember' : 'bg-ink-muted/60'}`}
        style={{ width: `${booked}%` }}
      />
    </div>
  );
}
