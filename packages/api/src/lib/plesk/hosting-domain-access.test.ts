import { describe, expect, test } from "bun:test";
import {
  dnsRecordIdsFromParsed,
  domainNamesFromPleskGet,
  hostingDomainCovers,
  hostingHostname,
  subdomainIdsFromParsed,
} from "./hosting-domain";

describe("hosting domain ownership", () => {
  test("accepts the domain and a host under it", () => {
    expect(hostingHostname("HTTPS://Example.com/path")).toBe("example.com");
    expect(hostingDomainCovers("example.com", "example.com")).toBe(true);
    expect(hostingDomainCovers("example.com", "blog.example.com")).toBe(true);
    expect(hostingDomainCovers("example.com", "notexample.com")).toBe(false);
    expect(hostingDomainCovers("example.com", "example.com.evil.test")).toBe(false);
  });

  test("reads DNS record ids and site names from Plesk", () => {
    expect(dnsRecordIdsFromParsed({
      packet: { dns: { get_rec: { result: [{ id: 9 }, { id: "10" }, { id: 0 }] } } },
    })).toEqual([9, 10]);

    expect(domainNamesFromPleskGet({
      packet: {
        webspace: { get: { result: { data: { gen_info: { name: "Example.com" } } } } },
        site: { get: { result: [{ data: { gen_info: { name: "shop.example.com" } } }] } },
      },
    })).toEqual(["example.com", "shop.example.com"]);

    expect(subdomainIdsFromParsed({
      packet: { subdomain: { get: { result: { id: 4, data: { name: "blog" } } } } },
    })).toEqual([{ id: 4, name: "blog" }]);
  });
});
