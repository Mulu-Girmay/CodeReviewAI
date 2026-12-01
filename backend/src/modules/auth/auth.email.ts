export const createVerificationEmail = (verificationUrl: string, mustChangePassword = false) => {
  const accountInstructions = mustChangePassword
    ? 'After verifying, sign in with the temporary password and choose a new password before accessing your workspace.'
    : 'Thank you for creating an account.';

  return {
    subject: 'Verify your email address',
    html: `
      <div>
        <h2>Welcome to AI Code Review Assistant!</h2>

        <p>${accountInstructions}</p>

        <p>Please verify your email address by clicking the button below:</p>

        <a href="${verificationUrl}">
          Verify Email Address
        </a>

        <p>This verification link expires in 15 minutes.</p>

        <p>If you did not create this account, you can ignore this email.</p>
      </div>
    `,
    text: `
      Welcome to AI Code Review Assistant!

      ${accountInstructions}

      Please verify your email address using this link:

      ${verificationUrl}

      This verification link expires in 15 minutes.
    `,
  };
};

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
