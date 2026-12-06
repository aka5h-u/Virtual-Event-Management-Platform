const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false, // use STARTTLS (upgrade connection to TLS after connecting)
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendRegisterationEmail = async (to, event) => {
  try {
    const info = await transporter.sendMail({
      from: `RED Event management services <team@fest.com>`, // sender address
      to: to, // list of recipients
      subject: `Registration confirmed: ${event.title}`, // subject line
      text: `You have registered to the event at ${event.scheduledAt}`, // plain text body
    });

    console.log("Message sent: %s", info.messageId);
    // Preview URL is only available when using an Ethereal test account
    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (err) {
    console.error("Error while sending mail:", err);
  }
};

module.exports = { sendRegisterationEmail };
