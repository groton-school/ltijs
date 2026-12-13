import { Collection, CollectionOptions } from '@battis/lazy-firestore';
import { DateConverter } from '@battis/lazy-firestore/converters/Date';
import { lib, LTIaaS, Nonce } from '@groton/ltijs-ltiaas';
import {
  DatabaseManager,
  IdToken,
  IdTokenClaims,
  IdTokenValidationMethod
} from 'ltijs';

interface Options extends Omit<CollectionOptions, 'path'> {
  databaseManager: DatabaseManager;

  /**
   * URL of LTIaaS redirect endpoint in the app (e.g.
   * `"https://example.com/api/auth/lti/ltiaas"`)
   */
  redirectUrl: string;

  /** Path to collection storing the LTIaaS token data in Firestore database */
  collectionPath: string;
}

export class FirestoreLTIaaS extends Collection<Nonce> implements LTIaaS {
  private static readonly NONCE = 'ltiaas-fs';

  private databaseManager;
  private redirectUrl: string;

  public constructor({
    databaseManager,
    redirectUrl,
    collectionPath = 'ltiaasTokens',
    ...options
  }: Options) {
    super({
      path: collectionPath,
      ...options,
      converter: [['expiresAt', DateConverter]]
    });
    this.databaseManager = databaseManager;
    this.redirectUrl = redirectUrl;
  }

  public buildRedirectUrl(nonce: string): string {
    return lib.buildRedirectUrl(this.redirectUrl, FirestoreLTIaaS.NONCE, nonce);
  }

  public async createNonce(
    idToken: IdToken,
    redirectTo: string
  ): Promise<string> {
    const nonce = (
      await this.create({
        data: new Nonce(idToken.id, redirectTo),
        strict: true
      })
    ).ref?.id;
    if (nonce) {
      return nonce;
    }
    throw new Error('Nonce creation failed');
  }

  public async consumeNonce(
    req: Request
  ): Promise<{ claims: IdTokenClaims; redirectTo: string } | undefined> {
    const {
      idToken: id,
      redirectTo,
      expiresAt
    } = (
      await this.delete({
        id: lib.getNonce(FirestoreLTIaaS.NONCE, req),
        strict: false
      })
    ).data || {};
    if (id && redirectTo && expiresAt && expiresAt > new Date()) {
      const claims = await this.databaseManager.getIdToken(id);
      if (claims) {
        return {
          claims,
          redirectTo
        };
      } else {
        throw new Error('No IdToken found');
      }
    }
    return undefined;
  }
}
