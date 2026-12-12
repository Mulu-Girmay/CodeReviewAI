export const createPasswordResetEmail = (resetUrl: string) => {
  return {
    subject: 'Reset your password',
    html: `
      <div>
        <h2>Password reset request</h2>

        <p>Click the link below to choose a new password:</p>

        <a href="${resetUrl}">
          Reset Password
        </a>

        <p>This link expires in 15 minutes and can only be used once.</p>

        <p>If you did not request a password reset, you can ignore this email.</p>
      </div>
    `,
    text: `
      Password reset request

      Use this link to choose a new password:

      ${resetUrl}

      This link expires in 15 minutes and can only be used once.

      If you did not request a password reset, you can ignore this email.
    `,
  };
};
