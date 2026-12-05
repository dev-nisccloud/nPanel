import { Context } from "hono";
import { rejectUnlessInfra } from "./infra-http-auth";

/**
 * Basic Plesk connection test. Infrastructure administrators only.
 */
export async function handleTestPleskConnection(c: Context) {
  const denied = await rejectUnlessInfra(c);
  if (denied) return denied;

  try {
    const PLESK_XML_ENDPOINT = process.env.PLESK_XML_ENDPOINT;

    const envCheck = {
      PLESK_XML_ENDPOINT: !!PLESK_XML_ENDPOINT,
      PLESK_SECRET_KEY: !!process.env.PLESK_SECRET_KEY,
    };

    let connectivityTest = null;
    if (PLESK_XML_ENDPOINT) {
      try {
        const startTime = Date.now();
        const response = await fetch(PLESK_XML_ENDPOINT, {
          method: 'HEAD',
          signal: AbortSignal.timeout(10000),
        });
        const duration = Date.now() - startTime;
        
        connectivityTest = {
          success: true,
          status: response.status,
          duration: `${duration}ms`,
        };
      } catch (error: any) {
        connectivityTest = {
          success: false,
          error: error.message,
        };
      }
    }

    return c.json({
      message: "Plesk Connection Test",
      timestamp: new Date().toISOString(),
      environment: envCheck,
      connectivity: connectivityTest,
    });
  } catch (error: any) {
    return c.json({
      error: "Test failed",
      message: error.message,
    }, 500);
  }
}
