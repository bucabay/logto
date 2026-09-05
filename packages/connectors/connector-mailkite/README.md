# MailKite email connector

The official Logto connector for the MailKite email service.

**Table of contents**

- [MailKite email connector](#mailkite-email-connector)
  - [Get started](#get-started)
  - [Register a MailKite account](#register-a-mailkite-account)
  - [Verify a sending domain](#verify-a-sending-domain)
  - [Create an API key](#create-an-api-key)
  - [Configure your connector](#configure-your-connector)
    - [Test MailKite email connector](#test-mailkite-email-connector)
    - [Config types](#config-types)

## Get started

[MailKite](https://mailkite.dev) is a transactional email API that also receives email and delivers it as signed webhooks. This connector uses its send API to deliver Logto's _verification codes_ and other sign-in emails.

## Register a MailKite account

Create an account at [mailkite.dev](https://mailkite.dev). You may skip this step if you already have one.

## Verify a sending domain

MailKite only sends from addresses on a domain you have verified.

In the MailKite dashboard, go to **Domains → Add domain**, enter the domain you want to send from (e.g. `example.com`), and add the DNS records it shows you (SPF, DKIM and a return-path CNAME). Verification completes automatically once the records resolve. See the [domains guide](https://mailkite.dev/docs/domains) for details.

## Create an API key

In the MailKite dashboard, go to **API keys → Create key**. Give it a name (e.g. "Logto") and copy the key — it starts with `mk_live_` and is shown only once.

If you scope the key to a domain, make sure it is the same domain as your `sender` address; a key scoped to a different domain is rejected with `key_scope`.

## Configure your connector

Fill out the `apiKey` field with the API key created above.

Fill out the `sender` field with an address on your verified domain (e.g. `noreply@example.com`).

Fill out the `senderName` field with a friendly name that will appear as the sender (e.g. "Logto"). This field is OPTIONAL.

You can add multiple MailKite email connector templates for different cases. Here is an example of adding a single template:

- Fill out the `subject` field, which works as the title of emails.
- Fill out the `content` field with arbitrary string-typed contents. Do not forget to leave placeholders like `{{code}}` for the random verification code.
- Fill out `usageType` with a Logto template type (e.g. `SignIn`, `Register`, `ForgotPassword`, `Generic`, `OrganizationInvitation`, …).
- Fill out `type` field with either `text/plain` or `text/html` for different types of content.

In order to enable full user flows, templates with usageType `Register`, `SignIn`, `ForgotPassword` and `Generic` are required.

Here is an example of MailKite connector template JSON:

```jsonc
[
    {
        "subject": "Welcome to Logto - Verify Your Account",
        "content": "Your verification code is {{code}}. This code will expire in 10 minutes.",
        "usageType": "Register",
        "type": "text/plain"
    },
    {
        "subject": "Sign in to Logto",
        "content": "Your sign-in verification code is {{code}}. This code will expire in 10 minutes.",
        "usageType": "SignIn",
        "type": "text/plain"
    },
    {
        "subject": "Reset Your Logto Password",
        "content": "Your password reset code is {{code}}. This code will expire in 10 minutes.",
        "usageType": "ForgotPassword",
        "type": "text/plain"
    },
    {
        "subject": "Logto Verification Code",
        "content": "Your verification code is {{code}}. This code will expire in 10 minutes.",
        "usageType": "Generic",
        "type": "text/plain"
    }
]
```

If a custom email template (Console → Sign-in experience → Email templates) sets a `replyTo`, the connector passes it to MailKite as the message's Reply-To address; a `sendFrom` in the form `Name <address@example.com>` overrides the configured sender for that message.

### Test MailKite email connector

You can type in an email address and click on "Send" to see whether the settings can work before "Save and Done".

That's it. Don't forget to [Enable connector in sign-in experience](https://docs.logto.io/docs/recipes/configure-connectors/email-connector/enable-email-sign-in/)

### Config types

| Name       | Type              |
|------------|-------------------|
| apiKey     | string            |
| sender     | string            |
| senderName | string (OPTIONAL) |
| templates  | Template[]        |

| Template Properties | Type        | Enum values                                          |
|---------------------|-------------|------------------------------------------------------|
| subject             | string      | N/A                                                  |
| content             | string      | N/A                                                  |
| usageType           | enum string | Logto `TemplateType` values (e.g. `Register`, `SignIn`, `ForgotPassword`, `Generic`, `OrganizationInvitation`, `UserPermissionValidation`, `BindNewIdentifier`, `MfaVerification`, `BindMfa`) |
| type                | enum string | 'text/plain' \| 'text/html'                          |
