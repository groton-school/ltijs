import { IdToken } from 'ltijs';

export class Nonce {
  public readonly expiresAt: Date;

  public constructor(
    /** {@link IdToken}.id */
    public readonly idToken: IdToken['id'],

    /** redirect URL within app */
    public readonly redirectTo: string
  ) {
    this.expiresAt = new Date(new Date().getTime() + 30000);
  }
}
