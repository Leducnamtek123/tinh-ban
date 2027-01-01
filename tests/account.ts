import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { accountKey, key, knowledgeKey } from "../lib/lbs/vault";

export async function registerMember(
  page: Page,
  origin = test.info().project.use.baseURL!,
) {
  const response = await page.request.post(
    new URL("/api/tai-khoan/register", origin).href,
    {
      headers: { origin },
      data: {
        name: "An",
        email: randomUUID() + "@example.test",
        password: randomUUID(),
      },
    },
  );
  expect(response.ok()).toBe(true);
  const { user } = await response.json();
  expect(user.admin).toBe(false);
  return {
    vaultKey: accountKey(key, user.subject),
    docsKey: accountKey(knowledgeKey, user.subject),
  };
}

// Exercise the management UI with the same session shape the server returns.
export async function mockAdminSession(page: Page) {
  await page.route("**/api/tai-khoan/session", async (route) => {
    await route.fulfill({
      json: {
        configured: false,
        user: {
          subject: "test-admin",
          name: "Quản trị mẫu",
          email: "admin@example.test",
          admin: true,
        },
      },
    });
  });
}
