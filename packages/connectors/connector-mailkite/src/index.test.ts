import nock from 'nock';

import { ConnectorErrorCodes, TemplateType } from '@logto/connector-kit';
import * as connectorKit from '@logto/connector-kit';

import createConnector from './index.js';
import type { MailKiteEmailConfig } from './types.js';
import { ContentType } from './types.js';

const getConfig = vi.fn();
// eslint-disable-next-line unicorn/no-useless-undefined
const getI18nEmailTemplate = vi.fn().mockResolvedValue(undefined);

const connector = await createConnector({ getConfig, getI18nEmailTemplate });

const sender = 'noreply@example.com';
const toEmail = 'test@example.com';
const apiKey = 'mk_live_test_key_123';

const mockedConfig: MailKiteEmailConfig = {
  apiKey,
  sender,
  senderName: 'Logto Test',
  templates: [
    {
      usageType: TemplateType.SignIn,
      type: ContentType.Text,
      subject: 'Sign-In Code',
      content: 'Your code is {{code}}',
    },
    {
      usageType: TemplateType.Register,
      type: ContentType.Html,
      subject: 'Registration Code',
      content: '<p>Your code is {{code}}</p>',
    },
    {
      usageType: TemplateType.ForgotPassword,
      type: ContentType.Text,
      subject: 'Password Reset Code',
      content: 'Your code is {{code}}',
    },
    {
      usageType: TemplateType.Generic,
      type: ContentType.Text,
      subject: 'Verification Code',
      content: 'Your code is {{code}}',
    },
  ],
};

const nockSend = (expectation: Record<string, unknown>) =>
  nock('https://api.mailkite.dev')
    .post('/v1/send')
    .matchHeader('authorization', `Bearer ${apiKey}`)
    .reply((_, body, callback) => {
      expect(body).toStrictEqual(expectation);
      callback(null, [200, { id: 'msg_test_0001', status: 'queued' }]);
    });

describe('MailKite email connector', () => {
  beforeEach(() => {
    nock.cleanAll();
    getI18nEmailTemplate.mockReset();
    // eslint-disable-next-line unicorn/no-useless-undefined
    getI18nEmailTemplate.mockResolvedValue(undefined);
  });

  it('should send a plain-text email from the default template', async () => {
    const scope = nockSend({
      from: `${mockedConfig.senderName} <${sender}>`,
      to: [toEmail],
      subject: 'Verification Code',
      text: 'Your code is 123456',
    });

    getConfig.mockResolvedValue(mockedConfig);

    await connector.sendMessage({
      to: toEmail,
      type: TemplateType.Generic,
      payload: { code: '123456' },
    });

    expect(scope.isDone()).toBe(true);
  });

  it('should send an HTML email when the default template type is text/html', async () => {
    const scope = nockSend({
      from: `${mockedConfig.senderName} <${sender}>`,
      to: [toEmail],
      subject: 'Registration Code',
      html: '<p>Your code is 654321</p>',
    });

    getConfig.mockResolvedValue(mockedConfig);

    await connector.sendMessage({
      to: toEmail,
      type: TemplateType.Register,
      payload: { code: '654321' },
    });

    expect(scope.isDone()).toBe(true);
  });

  it('should send email with custom i18n template', async () => {
    getI18nEmailTemplate.mockResolvedValue({
      subject: 'Custom Passcode {{code}}',
      content: '<p>Your passcode is {{code}}</p>',
      contentType: 'text/html',
      sendFrom: '{{application.name}}',
    });

    const scope = nockSend({
      from: 'Test App <noreply@example.com>',
      to: [toEmail],
      subject: 'Custom Passcode 123456',
      html: '<p>Your passcode is 123456</p>',
    });

    getConfig.mockResolvedValue(mockedConfig);

    await connector.sendMessage({
      to: toEmail,
      type: TemplateType.Generic,
      payload: {
        code: '123456',
        application: { name: 'Test App' },
      },
    });

    expect(scope.isDone()).toBe(true);
  });

  it('should allow sendFrom to override the sender when formatted as a mailbox', async () => {
    getI18nEmailTemplate.mockResolvedValue({
      subject: 'Mailbox {{code}}',
      content: 'Your code is {{code}}',
      contentType: 'text/plain',
      sendFrom: 'Support <support@example.com>',
    });

    const scope = nockSend({
      from: 'Support <support@example.com>',
      to: [toEmail],
      subject: 'Mailbox 123456',
      text: 'Your code is 123456',
    });

    getConfig.mockResolvedValue(mockedConfig);

    await connector.sendMessage({
      to: toEmail,
      type: TemplateType.Generic,
      payload: { code: '123456' },
    });

    expect(scope.isDone()).toBe(true);
  });

  it('should map the i18n replyTo onto the MailKite replyTo field', async () => {
    getI18nEmailTemplate.mockResolvedValue({
      subject: 'Custom Passcode {{code}}',
      content: 'Your passcode is {{code}}',
      contentType: 'text/plain',
      replyTo: '{{user.primaryEmail}}',
    });

    const scope = nockSend({
      from: `${mockedConfig.senderName} <${sender}>`,
      to: [toEmail],
      subject: 'Custom Passcode 123456',
      text: 'Your passcode is 123456',
      replyTo: 'user@example.com',
    });

    getConfig.mockResolvedValue(mockedConfig);

    await connector.sendMessage({
      to: toEmail,
      type: TemplateType.Generic,
      payload: {
        code: '123456',
        user: { primaryEmail: 'user@example.com' },
      },
    });

    expect(scope.isDone()).toBe(true);
  });

  it('should preserve statusCode and body on HTTP errors', async () => {
    nock('https://api.mailkite.dev')
      .post('/v1/send')
      .reply(403, { error: { code: 'key_scope', message: 'key not allowed for this domain' } });

    getConfig.mockResolvedValue(mockedConfig);

    await expect(
      connector.sendMessage({
        to: toEmail,
        type: TemplateType.Generic,
        payload: { code: '123456' },
      })
    ).rejects.toMatchObject({
      code: ConnectorErrorCodes.General,
      data: {
        statusCode: 403,
        body: { error: { code: 'key_scope', message: 'key not allowed for this domain' } },
      },
    });
  });

  it('should throw TemplateNotFound when no template is available', async () => {
    vi.spyOn(connectorKit, 'getConfigTemplateByType').mockReturnValue(
      // eslint-disable-next-line unicorn/no-useless-undefined
      undefined
    );
    getConfig.mockResolvedValue(mockedConfig);

    await expect(
      connector.sendMessage({
        to: toEmail,
        type: TemplateType.OrganizationInvitation,
        payload: { link: 'https://example.com' },
      })
    ).rejects.toMatchObject({ code: ConnectorErrorCodes.TemplateNotFound });

    vi.restoreAllMocks();
  });
});
