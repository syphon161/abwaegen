import { formatDate, todayISO } from './dates';

type Citation = {
  title: string;
  section: string;
  dateISO?: string;
  path: string;
  extra?: string;
};

/** A ready-to-copy citation for school papers / presentations. */
export function politixCitation({ title, section, dateISO, path, extra }: Citation): string {
  const date = formatDate(dateISO ?? todayISO());
  const detail = extra ? ` (${extra})` : '';
  const url = `${window.location.origin}${path}`;
  return `Politix: „${title}“. ${section}${detail}, ${date}. Online: ${url} – abgerufen am ${formatDate(todayISO())}.`;
}
