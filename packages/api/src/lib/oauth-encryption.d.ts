/**
 * Token encryption/decryption service
 * Uses AES-256-GCM for encrypting OAuth tokens at rest
 */
/**
 * Encrypt a token string
 * Returns format: {iv}:{authTag}:{encrypted}
 */
export declare function encryptToken(plaintext: string): string;
/**
 * Decrypt an encrypted token
 * Expects format: {iv}:{authTag}:{encrypted}
 */
export declare function decryptToken(ciphertext: string): string;
/**
 * Check if a string appears to be an encrypted token
 */
export declare function isEncryptedToken(value: string): boolean;
/**
 * Securely compare two strings (constant-time to prevent timing attacks)
 */
export declare function secureCompare(a: string, b: string): boolean;
/**
 * Generate a cryptographically secure random state token
 */
export declare function generateStateToken(): string;
/**
 * Generate a PKCE code verifier
 */
export declare function generateCodeVerifier(): string;
/**
 * Generate PKCE code challenge from verifier
 */
export declare function generateCodeChallenge(verifier: string): string;
/**
 * Rotate encryption key (for key rotation strategy)
 * This would decrypt all tokens with old key and re-encrypt with new key
 * Should be run as a maintenance script, not during normal operations
 */
export declare function rotateEncryptionKey(oldKey: string, newKey: string, encryptedTokens: string[]): Promise<string[]>;
