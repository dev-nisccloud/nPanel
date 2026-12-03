import { protectedProcedure, router } from "../../trpc";
import { NiscBackupListResponse, LogEntry, LogItem } from "../../types/nisc-backup";
import { z } from "zod";
import { extractList, idSchema, jetBackupNewestFirst, niscBackupCall, listSchema, sortByDateDesc, } from "./_helpers";
const logListSchema = listSchema.extend({
    type: z.number().optional(),
    username: z.string().optional(),
});
export const niscBackupLogsRouter = router({
    list: protectedProcedure
        .input(logListSchema)
        .query(async ({ input }) => {
        const { username, type, ...rest } = input;
        const params = jetBackupNewestFirst(rest, "start_time");
        const find = {};
        if (type != null)
            find.type = type;
        if (username)
            find["info.Account"] = username;
        if (Object.keys(find).length > 0)
            params.find = find;
        const data = await niscBackupCall("listLogs", params);
        const logs = sortByDateDesc(extractList(data, ["logs", "items"]), (log) => log.start_time
            ?? log.created);
        return { logs, total: logs.length };
    }),
    get: protectedProcedure
        .input(idSchema)
        .query(async ({ input }) => {
        return niscBackupCall("getLog", input);
    }),
    listItems: protectedProcedure
        .input(z.object({
        log_id: z.string(),
        page: z.number().optional(),
        limit: z.number().optional(),
    }))
        .query(async ({ input }) => {
        return niscBackupCall("listLogItems", input);
    }),
    getItem: protectedProcedure
        .input(idSchema)
        .query(async ({ input }) => {
        return niscBackupCall("getLogItem", input);
    }),
    delete: protectedProcedure
        .input(idSchema)
        .mutation(async ({ input }) => {
        return niscBackupCall("deleteLog", input);
    }),
});
