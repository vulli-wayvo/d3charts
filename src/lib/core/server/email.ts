import 'server-only';

import nodemailer from 'nodemailer';
import type Mail from 'nodemailer/lib/mailer';
import logger from './logger';
import { getConfig } from './config';

let transporter: nodemailer.Transporter | null = null;

export async function sendEmail(options: Mail.Options) {
  const config = getConfig('email');
  if (!transporter) {
    transporter = nodemailer.createTransport(config.smtp);
  }

  if (!config.smtp.host) {
    throw Error('SMTP host not configured!');
  }
  if (!options.from && config.smtp.from) {
    options.from = config.smtp.from;
  }
  if (!options.from) {
    throw Error('No from address configured!');
  }
  const info = await transporter.sendMail(options);

  logger.debug('Message sent: %s', info.messageId);
}
