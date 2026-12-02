import { ComparisonTable, ContentBand, RelatedLinks } from "@/pages/_components/ContentBlocks.tsx";
import { PRODUCTS, productMenuLabel } from "@/lib/product-names.ts";

type ComputeKey = "vps" | "vds" | "dedicated";

const COLUMNS: { key: "webHosting" | ComputeKey; title: string; href: string }[] = [
  { key: "webHosting", title: PRODUCTS.webHosting.name, href: PRODUCTS.webHosting.href },
  { key: "vps", title: productMenuLabel("vps"), href: PRODUCTS.vps.href },
  { key: "vds", title: productMenuLabel("vds"), href: PRODUCTS.vds.href },
  { key: "dedicated", title: PRODUCTS.dedicated.name, href: PRODUCTS.dedicated.href },
];

const ROWS = [
  {
    label: "Best for",
    cells: [
      "Business websites, WordPress and email",
      "Apps, APIs, stores and developer projects",
      "Workloads that need steady, reserved performance",
      "The heaviest workloads and strict isolation",
    ],
  },
  {
    label: "Resources",
    cells: ["Shared, managed for you", "Virtual cores and memory", "Dedicated vCPU cores held for your server", "A physical CPU, memory and disks"],
  },
  {
    label: "Operating system",
    cells: ["Looked after for you", "Linux distributions or Windows Server", "Chosen from the list shown for the server", "Chosen from the list shown for the machine"],
  },
  {
    label: "Access",
    cells: ["Control panel, SSH and command line", "Full root access", "Full root access", "Full root access to the whole machine"],
  },
  {
    label: "Who manages it",
    cells: [
      "We do",
      "You do. Server management is an add-on at checkout where the server offers it",
      "You do. Server management is an add-on at checkout where the server offers it",
      "You do. Server management is an add-on at checkout where the machine offers it",
    ],
  },
  {
    label: "Deployment",
    cells: [
      "Choose a plan and check out online",
      "Pick a size and city, check out online, then set it up in nPanel",
      "Pick a size and city, check out online, then set it up in nPanel",
      "Pick a machine and city, check out online, then set it up in nPanel",
    ],
  },
  {
    label: "Bandwidth",
    cells: ["Set by the plan", "10TB on a 1Gbps port", "10TB on a 1Gbps port", "Shown on each machine"],
  },
];

/** One comparison for the Compute family, shared by the VPS, VDS and Bare Metal pages. */
export function ComputeComparison({ current }: { current: ComputeKey }) {
  return (
    <ContentBand
      id="compare-servers"
      tone="muted"
      label="Compare"
      title="Which compute is right for your workload?"
      answer="Choose Web Hosting when you want websites and email managed for you. Choose Cloud Instances when you need root access to run your own software, Dedicated Compute when the cores must be held for you, and Bare Metal when you need a whole physical machine."
    >
      <ComparisonTable
        caption="Comparison of Web Hosting, Cloud Instances (VPS), Dedicated Compute (VDS) and Bare Metal"
        highlight={COLUMNS.findIndex((c) => c.key === current)}
        links
        columns={COLUMNS.map((c) => ({ title: c.title, href: c.key === current ? "#plans" : c.href }))}
        rows={ROWS}
      />
      <RelatedLinks className="mt-6" links={[{ label: "Compare all cloud products", href: "/hosting" }]} />
    </ContentBand>
  );
}
