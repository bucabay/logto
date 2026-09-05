import type { ConnectorMetadata } from '@logto/connector-kit';
import { ConnectorConfigFormItemType } from '@logto/connector-kit';

/**
 * MailKite transactional send API.
 * @see https://mailkite.dev/docs/api/send
 */
export const endpoint = 'https://api.mailkite.dev/v1/send';

export const defaultMetadata: ConnectorMetadata = {
  id: 'mailkite-email-service',
  target: 'mailkite-email',
  platform: null,
  name: {
    en: 'MailKite Email',
    'zh-CN': 'MailKite 邮件',
    de: 'MailKite E-Mail',
  },
  logo: './logo.svg',
  logoDark: null,
  description: {
    en: 'MailKite is a transactional email API with built-in inbound email delivered as signed webhooks.',
    'zh-CN': 'MailKite 是一个事务性电子邮件 API，内置以签名 Webhook 形式投递的收件功能。',
    de: 'MailKite ist eine API für transaktionale E-Mails mit integriertem Empfang per signierten Webhooks.',
  },
  readme: './README.md',
  formItems: [
    {
      key: 'apiKey',
      label: 'API Key',
      type: ConnectorConfigFormItemType.Text,
      required: true,
      placeholder: 'mk_live_…',
    },
    {
      key: 'sender',
      label: 'Sender Email',
      type: ConnectorConfigFormItemType.Text,
      required: true,
      placeholder: 'noreply@example.com',
    },
    {
      key: 'senderName',
      label: 'Sender Name',
      type: ConnectorConfigFormItemType.Text,
      required: false,
      placeholder: 'Logto',
    },
    {
      key: 'templates',
      label: 'Templates',
      type: ConnectorConfigFormItemType.Json,
      required: true,
      defaultValue: [
        {
          usageType: 'SignIn',
          type: 'text/plain',
          subject: 'Logto Sign-In Verification Code',
          content:
            'Your Logto sign-in verification code is {{code}}. The code will remain active for 10 minutes.',
        },
        {
          usageType: 'Register',
          type: 'text/plain',
          subject: 'Logto Registration Verification Code',
          content:
            'Your Logto sign-up verification code is {{code}}. The code will remain active for 10 minutes.',
        },
        {
          usageType: 'ForgotPassword',
          type: 'text/plain',
          subject: 'Logto Password Reset Verification Code',
          content:
            'Your Logto password reset verification code is {{code}}. The code will remain active for 10 minutes.',
        },
        {
          usageType: 'OrganizationInvitation',
          type: 'text/plain',
          subject: 'Logto Organization Invitation',
          content:
            'You have been invited to join an organization. Your invitation link is {{link}}.',
        },
        {
          usageType: 'Generic',
          type: 'text/plain',
          subject: 'Logto Verification Code',
          content:
            'Your Logto verification code is {{code}}. The code will remain active for 10 minutes.',
        },
        {
          usageType: 'UserPermissionValidation',
          type: 'text/plain',
          subject: 'Logto Permission Validation Code',
          content:
            'Your Logto permission validation code is {{code}}. The code will remain active for 10 minutes.',
        },
        {
          usageType: 'BindNewIdentifier',
          type: 'text/plain',
          subject: 'Logto New Identifier Binding Code',
          content:
            'Your Logto new identifier binding code is {{code}}. The code will remain active for 10 minutes.',
        },
        {
          usageType: 'MfaVerification',
          type: 'text/plain',
          subject: 'Logto MFA Verification Code',
          content:
            'Your Logto MFA verification code is {{code}}. The code will remain active for 10 minutes.',
        },
        {
          usageType: 'BindMfa',
          type: 'text/plain',
          subject: 'Logto 2-Step Verification Setup Code',
          content:
            'Your Logto 2-step verification setup code is {{code}}. The code will remain active for 10 minutes.',
        },
      ],
    },
  ],
};
