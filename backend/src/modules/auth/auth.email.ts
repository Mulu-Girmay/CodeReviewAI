export const createVerificationEmail = (verificationUrl: string) => {
  return {
    subject: 'Verify your email address',
    html: `
      <div>
        <h2>Welcome to AI Code Review Assistant!</h2>

        <p>Thank you for creating an account.</p>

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

      Please verify your email address using this link:

      ${verificationUrl}

      This verification link expires in 15 minutes.
    `,
  };
};
