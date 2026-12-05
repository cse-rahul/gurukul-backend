const nodemailer = require("nodemailer");

const mailSender = async (email, title, body) => {
  if (process.env.RESEND_API_KEY) {
    const configuredFrom = process.env.MAIL_FROM?.trim();
    const usesConsumerEmailDomain =
      /@(gmail|googlemail|yahoo|outlook|hotmail|live|icloud)\./i.test(
        configuredFrom || ""
      );
    const from =
      configuredFrom && !usesConsumerEmailDomain
        ? configuredFrom
        : "Gurukul <onboarding@resend.dev>";

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: title,
        html: body,
      }),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        `Resend email failed (${response.status}): ${
          result.message || response.statusText
        }`
      );
    }

    return result;
  }

  const requiredVariables = ["MAIL_HOST", "MAIL_USER", "MAIL_PASS"];
  const missingVariables = requiredVariables.filter(
    (variable) => !process.env[variable]
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing mail environment variables: ${missingVariables.join(", ")}`
    );
  }

  const port = process.env.MAIL_PORT
    ? Number(process.env.MAIL_PORT)
    : undefined;

  const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    ...(port ? { port } : {}),
    secure:
      process.env.MAIL_SECURE === "true" || port === 465,
    connectionTimeout: 30000,
    greetingTimeout: 15000,
    socketTimeout: 30000,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  return transporter.sendMail({
    from: process.env.MAIL_FROM || `Gurukul <${process.env.MAIL_USER}>`,
    to: email,
    subject: title,
    html: body,
  });
};

module.exports = mailSender;
