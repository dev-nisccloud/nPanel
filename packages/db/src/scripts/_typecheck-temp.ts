import * as ts from "typescript";
import path from "node:path";

const jobs = [
  {
    config: "c:/Users/somuo/Desktop/Projects/nPanel/packages/api/tsconfig.json",
    roots: [
      "c:/Users/somuo/Desktop/Projects/nPanel/packages/api/src/routers/sales-service-orders/index.ts",
      "c:/Users/somuo/Desktop/Projects/nPanel/packages/api/src/routers/sales-service-orders/public-apply.ts",
      "c:/Users/somuo/Desktop/Projects/nPanel/packages/api/src/routers/sales-service-orders/public-fields.ts",
      "c:/Users/somuo/Desktop/Projects/nPanel/packages/api/src/routers/sales-service-orders/schemas.ts",
      "c:/Users/somuo/Desktop/Projects/nPanel/packages/api/src/lib/rate-limit.ts",
    ],
  },
  {
    config: "c:/Users/somuo/Desktop/Projects/nPanel/packages/db/tsconfig.json",
    roots: ["c:/Users/somuo/Desktop/Projects/nPanel/packages/db/src/schema/sales-service-order.ts"],
  },
  {
    config: "c:/Users/somuo/Desktop/Projects/nPanel/apps/web/tsconfig.json",
    roots: [
      "c:/Users/somuo/Desktop/Projects/nPanel/apps/web/src/routes/service-order.$token.tsx",
      "c:/Users/somuo/Desktop/Projects/nPanel/apps/web/src/routes/agency.sales.service-orders.$id._index.tsx",
      "c:/Users/somuo/Desktop/Projects/nPanel/apps/web/src/routes/agency.sales.service-orders/create/_components/service-order-content.tsx",
      "c:/Users/somuo/Desktop/Projects/nPanel/apps/web/src/routes/agency.sales.service-orders/create/_components/form/userInputForm.tsx",
      "c:/Users/somuo/Desktop/Projects/nPanel/apps/web/src/routes/agency.sales.service-orders/create/_components/form/submit/PublicSubmitButton.tsx",
      "c:/Users/somuo/Desktop/Projects/nPanel/apps/web/src/routes/agency.sales.service-orders/create/_components/form/orderDetails/OrderDetailsForm.tsx",
      "c:/Users/somuo/Desktop/Projects/nPanel/apps/web/src/routes/agency.sales.service-orders/create/_components/form/companyDetails/ManualCompanyDetailsForm.tsx",
      "c:/Users/somuo/Desktop/Projects/nPanel/apps/web/src/routes/agency.sales.service-orders/_components/share-service-order-dialog.tsx",
      "c:/Users/somuo/Desktop/Projects/nPanel/apps/web/src/routes/agency.sales.service-orders/create/field-access.tsx",
      "c:/Users/somuo/Desktop/Projects/nPanel/apps/web/src/routes/agency.invoices/create/_components/ui/customTextInput.tsx",
      "c:/Users/somuo/Desktop/Projects/nPanel/apps/web/src/routes/agency.invoices/create/_components/ui/customNumberInput.tsx",
      "c:/Users/somuo/Desktop/Projects/nPanel/apps/web/src/routes/agency.invoices/create/_components/ui/dateInput.tsx",
      "c:/Users/somuo/Desktop/Projects/nPanel/apps/web/src/routes/agency.invoices/create/_components/ui/currencyInput.tsx",
      "c:/Users/somuo/Desktop/Projects/nPanel/apps/web/src/lib/session-gate.ts",
    ],
  },
];

const needles = [
  "sales-service-orders",
  "sales-service-order.ts",
  "rate-limit.ts",
  "agency.sales.service-orders",
  "service-order.",
  "session-gate.ts",
  "customTextInput.tsx",
  "customNumberInput.tsx",
  "dateInput.tsx",
  "currencyInput.tsx",
];

let failed = 0;
for (const job of jobs) {
  const dir = path.dirname(job.config);
  const read = ts.readConfigFile(job.config, ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(read.config, ts.sys, dir);
  const options = { ...parsed.options, noCheck: false };
  const program = ts.createProgram({ rootNames: job.roots, options });
  const diags = ts.getPreEmitDiagnostics(program).filter((d) => {
    const file = (d.file?.fileName ?? "").replaceAll("\\", "/");
    return needles.some((n) => file.includes(n));
  });
  console.log(`\n${path.basename(dir)} matched ${diags.length}`);
  for (const d of diags) {
    const file = d.file ? path.relative("c:/Users/somuo/Desktop/Projects/nPanel", d.file.fileName) : "";
    const pos = d.file && d.start != null ? d.file.getLineAndCharacterOfPosition(d.start) : null;
    console.log(`${file}:${pos ? pos.line + 1 : 0}:${pos ? pos.character + 1 : 0} TS${d.code} ${ts.flattenDiagnosticMessageText(d.messageText, " ")}`);
    failed++;
  }
}
process.exit(failed > 0 ? 1 : 0);
