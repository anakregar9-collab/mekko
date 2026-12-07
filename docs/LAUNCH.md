# Zagon za prve prave uporabnike — mekko.eu

Stanje (2026-12-03): aplikacija je pripravljena (potrditev e-pošte, pozabljeno geslo, sprememba gesla,
slovenski maili). Produkcija za zdaj teče na Supabase projektu **mekko-dev** (founder: "zaenkat ostani
na mekko-dev"); testne vsebine (4 testni prostori, 9 dogodkov, 4 ideje, 4 testni računi) so odstranjene.
Tvoj prostor »Craft club« in tvoj račun ostaneta.

Gesla, API ključe in SMTP gesla vpisuješ **samo v nadzorne plošče** (Vercel, Supabase, Resend) — nikoli v klepet.

## 1. Domena mekko.eu → Vercel (pri slovenskem registrarju, DNS nastavitve)
Domena je že dodana v Vercel projekt `mekko` (`mekko.eu`, `www.mekko.eu` → preusmeri na `mekko.eu`).
Pri registrarju v DNS dodaj:

| Tip | Ime / gostitelj | Vrednost |
|---|---|---|
| A | `@` (mekko.eu) | `216.198.79.1` |
| CNAME | `www` | `cname.vercel-dns.com.` |
| TXT | `_vercel` | `vc-domain-verify=mekko.eu,c505183a0d0fd2f1865e` |
| TXT | `_vercel` | `vc-domain-verify=www.mekko.eu,6a1202c9e17eff42f063` |

Če obstajajo stari A/AAAA zapisi za `@` ali `www` (parkirna stran registrarja), jih izbriši.
Po 10 min – nekaj urah Vercel sam izda HTTPS certifikat.

## 2. Pošiljanje mailov — Resend (brezplačno do 3.000 mailov/mesec, 100/dan)
1. Ustvari račun na resend.com (lahko z Google prijavo).
2. Domains → Add domain → `mekko.eu`, regija **EU (Ireland)**.
3. Resend pokaže 3–4 DNS zapise (MX + TXT za `send`, TXT `resend._domainkey`, po želji DMARC). Vpiši jih pri registrarju
   **točno tako**, kot jih pokaže Resend, in klikni Verify.
4. API Keys → Create API key (Permission: *Sending access*, Domain: mekko.eu). Ključ skopiraj — rabiš ga v koraku 3.

## 3. Supabase (projekt mekko-dev) → Authentication
1. **Emails → SMTP Settings → Enable custom SMTP**
   - Sender email: `obvestila@mekko.eu`, Sender name: `Mekko`
   - Host `smtp.resend.com`, Port `465`, Username `resend`, Password = Resend API ključ.
2. **Emails → Templates** — za vsakega prilepi zadevo in HTML iz repozitorija:
   - Confirm signup: zadeva `Potrdi svoj račun Mekko`, vsebina `supabase/templates/confirmation.html`
   - Reset password: zadeva `Mekko: nastavi novo geslo`, vsebina `supabase/templates/recovery.html`
   - Change email address: zadeva `Mekko: potrdi nov e-poštni naslov`, vsebina `supabase/templates/email_change.html`
3. **URL Configuration**: Site URL `https://mekko.eu`; Redirect URLs dodaj `https://mekko.eu/**` in
   `https://mekko-movella.vercel.app/**`.
4. **Sign In / Providers → Email**: vklopi **Confirm email**. (Šele PO koraku 1 — vgrajeni Supabase mailer pošlje le 2 maila na uro.)
5. **Rate limits**: "Emails sent" nastavi na npr. 100 na uro.

## 4. Vercel → Settings → Environment Variables (Production)
- `NEXT_PUBLIC_SITE_URL` = `https://mekko.eu` → potem Redeploy.

## 4b. Prijava z Googlom (približno 10 minut)
Gumb »Nadaljuj z Googlom« je v aplikaciji pripravljen, a skrit, dokler Google ni nastavljen.
1. Odpri https://console.cloud.google.com in ustvari projekt **Mekko**.
2. **Google Auth Platform → Branding**: ime aplikacije `Mekko`, e-pošta za podporo (tvoja), po želji logotip.
   Pod *Authorized domains* dodaj `mekko.eu` in `supabase.co`. Povezavi na pogoje: `https://mekko.eu/pogoji`,
   zasebnost: `https://mekko.eu/zasebnost`.
3. **Audience**: *External* → **Publish app** (»In production«). Za ime in e-pošto Google ne zahteva pregleda.
4. **Clients → Create client** → *Web application*, ime `Mekko`:
   - *Authorized JavaScript origins*: `https://mekko.eu`, `https://mekko-movella.vercel.app`
   - *Authorized redirect URIs*: `https://ahiojayknfjvorokscfh.supabase.co/auth/v1/callback`
   - Create → skopiraj **Client ID** in **Client secret** (secret je geslo — nikoli v klepet).
5. **Supabase → Authentication → Sign In / Providers → Google**: vklopi, prilepi Client ID in Client secret, Save.
6. **Supabase → Authentication → URL Configuration → Redirect URLs**: mora vsebovati
   `https://mekko-movella.vercel.app/**` in `https://mekko.eu/**` (sicer te Google vrne na napačno stran).
7. Sporoči mi → v Vercel nastavim `NEXT_PUBLIC_GOOGLE_LOGIN=1` in objavim; gumb se prikaže.

Na Googlovem zaslonu za izbiro računa bo pisalo »nadaljuj na ahiojayknfjvorokscfh.supabase.co«. Da bi pisalo
mekko.eu, rabi Supabase lastno domeno (plačljiv dodatek na Pro paketu) — za začetek ni nujno.

## 5. Preizkus (5 minut)
1. V zasebnem oknu odpri https://mekko.eu → Prijava → Nov račun z drugim e-naslovom.
2. Mail »Potrdi svoj račun Mekko« mora priti (preveri tudi neželeno pošto) → klik → onboarding.
3. Odjava → »Pozabljeno geslo?« → mail → nastavi novo geslo → prijava z novim geslom.
4. Ko je Google nastavljen: odjava → »Nadaljuj z Googlom« → izberi račun → pri prvem vstopu onboarding (pogoji, uporabniško ime).
5. Sporoči mi, če kaj ne dela — preverim dnevnike.

## Še odprto pred javnim zagonom
- Podatki upravljavca (ime podjetja/s.p., naslov, davčna) v Pogojih in Zasebnosti so še nadomestki → pravni pregled.
- Stran je še `noindex` (iskalniki je ne kažejo) — odstranimo ob javnem zagonu.
- Brisanje fotografij izbrisanih računov iz shrambe: rabi Supabase secret key v Vercelu (dodaš ga ti).
- Ločena produkcijska baza: ko bo Supabase Pro ali pavziran projekt `movela`.
- Videi tečajev: brezplačni Supabase ima omejitev 50 MB na datoteko.
