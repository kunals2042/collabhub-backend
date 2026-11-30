import transporter from '../config/email.js';

export const sendVerificationEmail = async (
  email,
  otp
) => {
  await transporter.sendMail({
    from: `"CollabHub" <${process.env.SMTP_USER}>`,

    to: email,

    subject: 'Verify your CollabHub account',

    text: `Your CollabHub verification code is ${otp}. It expires in 5 minutes.`,

    html: `
      <div style="
        max-width: 480px;
        margin: auto;
        padding: 32px;
        font-family: Arial, sans-serif;
        color: #222222;
      ">
        <h1 style="color: #D92D38;">
          CollabHub
        </h1>

        <h2>Verify your email address</h2>

        <p>
          Welcome to CollabHub! Use the verification
          code below to verify your account.
        </p>

        <div style="
          background: #FFF0F1;
          border-radius: 12px;
          padding: 24px;
          text-align: center;
          font-size: 32px;
          font-weight: bold;
          letter-spacing: 8px;
          color: #D92D38;
        ">
          ${otp}
        </div>

        <p>
          This code will expire in 5 minutes.
        </p>

        <p>
          Please do not share this code with anyone.
        </p>

        <hr style="
          border: 0;
          border-top: 1px solid #E5E5E5;
        " />

        <p style="color: #717171; font-size: 12px;">
          If you did not request this verification,
          you can ignore this email.
        </p>

        <p>Team CollabHub</p>
      </div>
    `,
  });
};
export const sendPasswordResetEmail = async (
  email,
  otp
) => {
  await transporter.sendMail({
    from: `"CollabHub" <${process.env.SMTP_USER}>`,

    to: email,

    subject: 'Reset your CollabHub password',

    text: `Your password reset code is ${otp}. It expires in 5 minutes.`,

    html: `
      <div style="
        max-width: 480px;
        margin: auto;
        padding: 32px;
        font-family: Arial, sans-serif;
        color: #222222;
      ">
        <h1 style="color: #D92D38;">
          CollabHub
        </h1>

        <h2>Reset your password</h2>

        <p>
          We received a request to reset your
          CollabHub account password.
        </p>

        <p>Use the following verification code:</p>

        <div style="
          background: #FFF0F1;
          border-radius: 12px;
          padding: 24px;
          text-align: center;
          font-size: 32px;
          font-weight: bold;
          letter-spacing: 8px;
          color: #D92D38;
        ">
          ${otp}
        </div>

        <p>
          This code will expire in 5 minutes.
        </p>

        <p>
          Please do not share this code with anyone.
        </p>

        <p style="color: #717171;">
          If you did not request a password reset,
          you can safely ignore this email.
        </p>

        <p>Team CollabHub</p>
      </div>
    `,
  });
};