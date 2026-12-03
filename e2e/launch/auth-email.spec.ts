import { expect, test, type Page } from "@playwright/test";
import { login, serviceClient, signUp, TEST_PASSWORD, uid } from "../helpers";

const MAILPIT = process.env.MAILPIT_URL ?? "http://127.0.0.1:54324";

/** Wait for the newest mail to `to` in local Mailpit and return its HTML. */
async function latestMail(to: string): Promise<{ subject: string; html: string }> {
  for (let i = 0; i < 40; i++) {
    const res = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`);
    const body = (await res.json()) as { messages?: { ID: string; Subject: string }[] };
    const msg = body.messages?.[0];
    if (msg) {
      const full = (await (await fetch(`${MAILPIT}/api/v1/message/${msg.ID}`)).json()) as { HTML: string };
      return { subject: msg.Subject, html: full.HTML };
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`no mail for ${to}`);
}

function linkFrom(html: string): string {
  const m = html.match(/href="([^"]*\/auth\/potrditev[^"]*)"/);
  if (!m) throw new Error("no confirm link in mail");
  return m[1].replaceAll("&amp;", "&");
}

async function signOut(page: Page) {
  await page.goto("/moj-mekko");
  await page.getByRole("button", { name: "Odjava" }).click();
  await expect(page).toHaveURL(/\/prijava/);
}

test("forgotten password: Slovene mail, link sets a new password, old one stops working", async ({
  page,
}) => {
  const { email } = await signUp(page, "Pozabljiva Petra");
  await signOut(page);

  await page.getByRole("link", { name: "Pozabljeno geslo?" }).click();
  await expect(page).toHaveURL(/\/pozabljeno-geslo/);
  // Next keeps the previous route hidden in the DOM; target the visible field.
  await page.getByRole("textbox", { name: "E-pošta" }).fill(email);
  await page.getByRole("button", { name: /Pošlji povezavo/ }).click();
  await expect(page.getByText(/Če račun s tem naslovom obstaja/)).toBeVisible();

  const mail = await latestMail(email);
  expect(mail.subject).toContain("novo geslo");
  const url = new URL(linkFrom(mail.html));
  await page.goto(url.pathname + url.search);
  await expect(page).toHaveURL(/\/nastavi-geslo/);

  const fresh = "Novo-geslo-2027";
  await page.getByLabel("Novo geslo", { exact: true }).fill(fresh);
  await page.getByLabel("Ponovi geslo").fill(fresh);
  await page.getByRole("button", { name: "Shrani novo geslo" }).click();
  await expect(page).toHaveURL(/\/moj-mekko\?geslo=1/);
  await expect(page.getByTestId("status-notice")).toHaveText("Geslo je spremenjeno.");

  await signOut(page);
  await login(page, email, TEST_PASSWORD);
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page).toHaveURL(/\/prijava/);
  await login(page, email, fresh);
  await expect(page).toHaveURL(/\/moj-mekko|\/odkrivanje|\/$/);
});

test("forgot form does not reveal whether an account exists", async ({ page }) => {
  await page.goto("/pozabljeno-geslo");
  await page.getByLabel("E-pošta").fill(`${uid("nobody")}@example.test`);
  await page.getByRole("button", { name: /Pošlji povezavo/ }).click();
  await expect(page.getByText(/Če račun s tem naslovom obstaja/)).toBeVisible();
});

test("set-password page needs a signed-in user", async ({ page }) => {
  await page.goto("/nastavi-geslo");
  await expect(page).toHaveURL(/\/pozabljeno-geslo/);
});

test("signup confirmation link signs the user in and continues to onboarding", async ({ page }) => {
  const email = `${uid("conf")}@example.test`;
  const { data, error } = await serviceClient().auth.admin.generateLink({
    type: "signup",
    email,
    password: TEST_PASSWORD,
  });
  expect(error).toBeNull();
  await page.goto(`/auth/potrditev?token_hash=${data.properties!.hashed_token}&type=signup`);
  await expect(page).toHaveURL(/\/onboarding/);
});

test("an invalid or used link explains itself on the login page", async ({ page }) => {
  await page.goto("/auth/potrditev?token_hash=neveljavno&type=signup");
  await expect(page).toHaveURL(/\/prijava\?napaka=povezava/);
  await expect(page.getByTestId("bad-link")).toContainText("Povezava ni veljavna");
});

test("Moj Mekko links to changing the password", async ({ page }) => {
  await signUp(page, "Geslo Gregor");
  await page.getByRole("link", { name: /Spremeni geslo/ }).click();
  await expect(page).toHaveURL(/\/nastavi-geslo/);
  await expect(page.getByLabel("Novo geslo", { exact: true })).toBeVisible();
});
