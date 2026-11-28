import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTransport } from 'nodemailer';
import { DEFAULT_POSTIAL_SENDER, postialSender, requirePostialSender } from '../lib/mail-sender';

test('accepts the Postial default and a bare Postial address', () => {
  assert.equal(requirePostialSender(DEFAULT_POSTIAL_SENDER), DEFAULT_POSTIAL_SENDER);
  assert.equal(requirePostialSender('support@postial.co'), 'support@postial.co');
  assert.equal(requirePostialSender('  POSTIAL <SUPPORT@MAIL.POSTIAL.CO>  '), 'POSTIAL <SUPPORT@MAIL.POSTIAL.CO>');
});

test('refuses missing, foreign, lookalike, multiple and parser-confusing From addresses', () => {
  for (const invalid of [
    undefined,
    '',
    'Postial <noreply@mail.mintapis.com>',
    'support@postial.co.example.org',
    'Postial <support@postial.co>, other@example.org',
    'Postial <support@postial.co>;other@example.org',
    'Postial\r\nBcc: other@example.org <support@postial.co>',
    'foreign@example.org (Postial <support@postial.co>',
    'foreign@example.org (x) <support@postial.co>',
    '"foreign@example.org" <support@postial.co>',
    'Team: foreign@example.org; <support@postial.co>',
    'Postial <support@postial.co> (comment)',
    'support..x@postial.co',
  ]) {
    assert.equal(postialSender(invalid), undefined, String(invalid));
    assert.throws(() => requirePostialSender(invalid), /Postial email requires one From address/);
  }
});

test('the accepted sender is the envelope and header sender Nodemailer emits', async () => {
  const transport = createTransport({ streamTransport: true, buffer: true });
  for (const [value, mailbox] of [[DEFAULT_POSTIAL_SENDER, 'noreply@mail.postial.co'], ['support@postial.co', 'support@postial.co']]) {
    const info = await transport.sendMail({ from: requirePostialSender(value), to: 'recipient@example.invalid', subject: 'offline fixture', text: 'fixture' });
    assert.equal(info.envelope.from, mailbox);
    const header = info.message.toString().split('\r\n').find((line) => line.startsWith('From:'));
    assert.ok(header?.endsWith(mailbox) || header?.endsWith(`<${mailbox}>`), header);
  }
});
