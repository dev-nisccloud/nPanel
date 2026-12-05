import { router, niscBackupAdminProcedure, niscBackupOwnerProcedure } from "../../trpc";
import { z } from "zod";
import { niscBackupCall } from "./_helpers";

const settingsInput = z.record(z.string(), z.unknown());

export const niscBackupSettingsRouter = router({
  getRestore: niscBackupAdminProcedure.query(async () => {
    return niscBackupCall("getSettingsRestore");
  }),

  manageRestore: niscBackupOwnerProcedure
    .input(settingsInput)
    .mutation(async ({ input }) => {
      return niscBackupCall("manageSettingsRestore", input);
    }),

  getSecurity: niscBackupAdminProcedure.query(async () => {
    return niscBackupCall("getSettingsSecurity");
  }),

  manageSecurity: niscBackupOwnerProcedure
    .input(settingsInput)
    .mutation(async ({ input }) => {
      return niscBackupCall("manageSettingsSecurity", input);
    }),

  getPrivacy: niscBackupAdminProcedure.query(async () => {
    return niscBackupCall("getSettingsPrivacy");
  }),

  managePrivacy: niscBackupOwnerProcedure
    .input(settingsInput)
    .mutation(async ({ input }) => {
      return niscBackupCall("manageSettingsPrivacy", input);
    }),

  getPanel: niscBackupAdminProcedure.query(async () => {
    return niscBackupCall("getSettingsPanel");
  }),

  managePanel: niscBackupOwnerProcedure
    .input(settingsInput)
    .mutation(async ({ input }) => {
      return niscBackupCall("manageSettingsPanel", input);
    }),

  getSnapshots: niscBackupAdminProcedure.query(async () => {
    return niscBackupCall("getSettingsSnapshots");
  }),

  manageSnapshots: niscBackupOwnerProcedure
    .input(settingsInput)
    .mutation(async ({ input }) => {
      return niscBackupCall("manageSettingsSnapshots", input);
    }),

  getBinary: niscBackupAdminProcedure.query(async () => {
    return niscBackupCall("getSettingsBinary");
  }),

  manageBinary: niscBackupOwnerProcedure
    .input(settingsInput)
    .mutation(async ({ input }) => {
      return niscBackupCall("manageSettingsBinary", input);
    }),

  getResource: niscBackupAdminProcedure.query(async () => {
    return niscBackupCall("getSettingsResource");
  }),

  manageResource: niscBackupOwnerProcedure
    .input(settingsInput)
    .mutation(async ({ input }) => {
      return niscBackupCall("manageSettingsResource", input);
    }),

  listNotificationIntegrationTypes: niscBackupAdminProcedure.query(async () => {
    return niscBackupCall("listNotificationIntegrationTypes");
  }),

  listEnabledNotificationIntegrations: niscBackupAdminProcedure.query(async () => {
    return niscBackupCall("listEnabledNotificationIntegrations");
  }),

  getEnabledNotificationIntegration: niscBackupAdminProcedure
    .input(z.object({ type: z.string() }))
    .query(async ({ input }) => {
      return niscBackupCall("getEnabledNotificationIntegration", input);
    }),

  deleteEnabledNotificationIntegration: niscBackupOwnerProcedure
    .input(z.object({ type: z.string() }))
    .mutation(async ({ input }) => {
      return niscBackupCall("deleteEnabledNotificationIntegration", input);
    }),
});
