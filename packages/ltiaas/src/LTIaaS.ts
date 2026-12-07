import type { IdToken, IdTokenClaims } from 'ltijs';
import type { Nonce } from './Nonce.js';

export interface LTIaaS {
  buildRedirectUrl(nonce: string): string;

  /**
   * Create a new {@link Nonce}
   *
   * Called by the LTI as the final step of an LTI launch
   *
   * @returns the {@link Nonce.id} value
   */
  createNonce(idToken: IdToken, redirectTo: string): Promise<string>;

  /**
   * Consume a {@link Nonce}
   *
   * Called by the app receiving the {@link Nonce} to authenticate the launch/user.
   *
   * @returns `undefined` if {@link Nonce} has already been consumed or has expired
   */
  consumeNonce(
    req: Request
  ): Promise<{ claims: IdTokenClaims; redirectTo: string } | undefined>;
}
