import { z } from 'zod';

import { templateTypeGuard, TemplateType } from '@logto/connector-kit';

/**
 * @doc https://mailkite.dev/docs/api/send
 */

export enum ContentType {
  Text = 'text/plain',
  Html = 'text/html',
}

/**
 * MailKite `POST /v1/send` request payload (Bearer-authenticated).
 */
export type MailKiteEmailRequest = {
  from: string;
  to: string[];
  subject: string;
  text?: string;
  html?: string;
  replyTo?: string;
};

/**
 * Template configuration for different usage types
 */
const templateGuard = z.object({
  usageType: templateTypeGuard,
  type: z.nativeEnum(ContentType),
  subject: z.string(),
  content: z.string(), // With variable {{code}}, supports HTML
});

/**
 * MailKite connector configuration
 */
export const mailKiteEmailConfigGuard = z.object({
  apiKey: z.string(),
  sender: z.string().email(),
  senderName: z.string().optional(),
  templates: z.array(templateGuard).refine(
    (templates) =>
      [
        TemplateType.Register,
        TemplateType.SignIn,
        TemplateType.ForgotPassword,
        TemplateType.Generic,
      ].every((requiredType) =>
        templates.map((template) => template.usageType).includes(requiredType)
      ),
    (templates) => ({
      message: `Template with UsageType (${[
        TemplateType.Register,
        TemplateType.SignIn,
        TemplateType.ForgotPassword,
        TemplateType.Generic,
      ]
        .filter(
          (requiredType) => !templates.map((template) => template.usageType).includes(requiredType)
        )
        .join(', ')}) should be provided!`,
    })
  ),
});

export type MailKiteEmailConfig = z.infer<typeof mailKiteEmailConfigGuard>;
