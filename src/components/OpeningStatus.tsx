import { useOpeningStatus } from '../utils/openingStatus';

type OpeningStatusProps = {
  className?: string;
};

export default function OpeningStatus({ className }: OpeningStatusProps) {
  const status = useOpeningStatus();
  if (!status) return null;

  return (
    <p
      className={`opening-status${status.isOpen ? ' is-open' : ' is-closed'}${className ? ` ${className}` : ''}`}
    >
      <span className="opening-status__dot" aria-hidden="true" />
      <span className="opening-status__state">{status.statusText}</span>
      <span className="opening-status__sep" aria-hidden="true">·</span>
      <span className="opening-status__detail">{status.detailText}</span>
    </p>
  );
}
