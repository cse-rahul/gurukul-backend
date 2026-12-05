const mongoose = require("mongoose");
const mailSender = require("../utils/mailSender");
const emailTemplate = require("../mail/templates/emailVerificationTemplate");

const OTPSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    // trim: true,
  },
  otp: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now(),
    expires: 5 * 60,
    // The document will be automatically deleted after 5 minutes of its creation time
  },
});

// Define a function to send emails
async function sendVerificationEmail(email, otp) {
  try {
    const mailResponse = await mailSender(
      email,
      "Verification Email from Gurukul",
      emailTemplate(otp)
    );

    if (!mailResponse) {
      throw new Error("Mail server did not return a delivery result");
    }

    console.log("OTP email sent successfully:", mailResponse.messageId || "sent");
  } catch (error) {
    console.error("Error occurred while sending OTP email:", error.message);
    throw error;
  }
}

// Send OTP before the database record is created.
OTPSchema.pre("save", async function () {
  if (this.isNew) {
    await sendVerificationEmail(this.email, this.otp);
  }
});

const OTP = mongoose.model("OTP", OTPSchema);

module.exports = OTP;
