import addressparser from 'nodemailer/lib/addressparser';

export const DEFAULT_POSTIAL_SENDER = 'Postial <noreply@mail.postial.co>';

// Plain display names only: no quotes, comments, groups, separators or brackets, so the
// mailbox checked here is the mailbox Nodemailer sends from.
const DISPLAY_NAME = /^[\p{L}\p{N} .'_-]+$/u;
const POSTIAL_MAILBOX = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:mail\.)?postial\.co$/i;

export function postialSender(value: string | undefined) {
  if (!value || /[\r\n]/.test(value)) return;
  const sender = value.trim();
  const displayAddress = /^([^<>]*)<([^<>]+)>$/.exec(sender);
  const name = displayAddress ? displayAddress[1].trim() : '';
  const mailbox = displayAddress ? displayAddress[2] : sender;
  if (displayAddress && !DISPLAY_NAME.test(name)) return;
  if (!POSTIAL_MAILBOX.test(mailbox)) return;
  const parsed = addressparser(sender);
  if (parsed.length !== 1) return;
  const [entry] = parsed;
  if (!('address' in entry) || 'group' in entry) return;
  if (entry.address.toLowerCase() !== mailbox.toLowerCase() || entry.name !== name) return;
  return sender;
}

export function requirePostialSender(value: string | undefined) {
  const sender = postialSender(value);
  if (!sender) throw new Error('Postial email requires one From address on postial.co or mail.postial.co');
  return sender;
}
