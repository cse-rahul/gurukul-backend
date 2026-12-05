const nodemailer = require("nodemailer");

const mailSender = async (email, title, body) => {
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
