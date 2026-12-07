import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal/legal-page";
import { OPERATOR, ORGANIZER_TERMS_VERSION } from "@/lib/legal";

export const metadata: Metadata = { title: "Pogoji za organizatorje" };

const a = "font-semibold text-brand-strong underline";

export default function Page() {
  return (
    <LegalPage
      title="Pogoji za organizatorje"
      version={ORGANIZER_TERMS_VERSION}
      intro={
        <>
          <p>
            Ta dogovor velja med {OPERATOR.name}, {OPERATOR.address} (»Mekko«) in osebo ali organizacijo, ki
            na Mekku odpre prostor (studio, skupnost ali ustvarjalec) in v njem objavlja dogodke, karte ali
            tečaje (»organizator«). Lastnik prostora ga sprejme ob odprtju prostora v imenu organizatorja.
          </p>
          <p>
            Dopolnjuje{" "}
            <Link href="/pogoji" className={a}>
              Pogoje uporabe
            </Link>
            , ki veljajo za vse uporabnike. Če se kaj razlikuje, za delo organizatorja velja ta dogovor. Kako
            obdelujemo osebne podatke, piše v{" "}
            <Link href="/zasebnost" className={a}>
              Politiki zasebnosti
            </Link>
            .
          </p>
        </>
      }
      sections={[
        {
          id: "vloga",
          title: "Kaj Mekko je in kaj ni",
          body: (
            <>
              <p>
                Mekko je prostor za predstavitev in prijave. Organizatorju omogoča, da objavi ponudbo,
                sprejema prijave in obvešča udeležence.
              </p>
              <ul>
                <li>
                  <strong>
                    Pogodbo o udeležbi, karti ali tečaju sklene udeleženec neposredno z organizatorjem.
                  </strong>{" "}
                  Mekko ni prodajalec, ni organizator dogodkov in ni stranka te pogodbe.
                </li>
                <li>
                  <strong>Mekko ne sprejema, ne hrani in ne izplačuje denarja.</strong> Udeleženci plačajo
                  organizatorju po njegovih navodilih (nakazilo na organizatorjev račun, organizatorjeva
                  lastna plačilna povezava ali plačilo na kraju samem).
                </li>
                <li>
                  Mekko nikoli sam ne potrdi, da je bilo plačilo prejeto. To naredi organizator v svojem
                  prostoru.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "organizator",
          title: "Kdo je lahko organizator",
          body: (
            <ul>
              <li>
                Organizator je lahko podjetje, samostojni podjetnik, društvo, zavod ali posameznik, ki
                dejavnost opravlja zakonito (na primer kot osebno dopolnilno delo ali občasno, kadar zakon to
                dopušča).
              </li>
              <li>
                Lastnik prostora mora biti polnoleten. Če prostor odpre v imenu organizacije, potrjuje, da jo
                sme zastopati.
              </li>
              <li>
                Organizator mora udeležencem jasno povedati, kdo je (ime ali naziv, kraj in kontakt) in ali
                ponudbo daje kot podjetje ali kot zasebnik, saj so od tega odvisne pravice udeležencev.
              </li>
              <li>
                Za dejanja članov ekipe, ki jih povabi v prostor, odgovarja organizator. Lastnik lahko ekipo
                kadar koli spremeni.
              </li>
            </ul>
          ),
        },
        {
          id: "ponudba",
          title: "Objava dogodkov, kart in tečajev",
          body: (
            <ul>
              <li>
                Opisi, termini, lokacija, cene, število mest, starostne omejitve in pogoji odjave morajo biti
                resnični, popolni in jasni. Cena mora biti končna (z vsemi davki in obveznimi stroški).
              </li>
              <li>
                Cene in pogojev plačila po objavi ni mogoče spremeniti za že oddane prijave. Če se dogodek
                spremeni ali odpade, organizator to čim prej sporoči v Mekku, da udeleženci prejmejo
                obvestilo.
              </li>
              <li>
                Navodila za plačilo (IBAN, sklic, povezava) morajo voditi na organizatorja samega, ne na
                tretjo osebo.
              </li>
              <li>
                Ponudba ne sme biti nezakonita, zavajajoča ali nevarna. Dejavnosti, ki zahtevajo posebno
                dovoljenje, usposobljenost ali zavarovanje, organizator objavi samo, če ima vse potrebno.
              </li>
            </ul>
          ),
        },
        {
          id: "placila",
          title: "Plačila, računi in davki",
          body: (
            <>
              <ul>
                <li>
                  <strong>Za plačila, račune in davke odgovarja organizator.</strong> To vključuje izdajo
                  računov, davčno potrjevanje gotovinskih računov, kadar ga zakon zahteva, obračun davkov in
                  DDV ter vodenje evidenc.
                </li>
                <li>
                  Pregled plačil v Mekku (»Plačila«) je samo pomoč pri delu. Ni knjigovodska evidenca in ne
                  nadomešča računov.
                </li>
                <li>
                  Če organizator uporablja lastno plačilno povezavo (na primer svoj Stripe račun), zanjo
                  veljajo pogoji tega ponudnika. Mekko pri tem ni udeležen.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "odpovedi",
          title: "Odpovedi, vračila, karte in tečaji",
          body: (
            <ul>
              <li>
                Pogoje odjave in vračil določi organizator in jih navede pri ponudbi. Vračila izvede
                organizator sam, Mekko denarja ne vrača.
              </li>
              <li>
                Če organizator odpove termin, na katerega je bil udeleženec prijavljen s karto, se obisk vrne
                na karto. Za denarna vračila velja dogovor med organizatorjem in udeležencem.
              </li>
              <li>
                Neizkoriščeni obiski na karti po izteku veljavnosti zapadejo. Organizator lahko veljavnost po
                svoji presoji podaljša.
              </li>
              <li>
                Pri tečajih organizator zagotovi, da so lekcije dostopne v obsegu, ki ga je obljubil. Videi z
                YouTuba ostanejo na organizatorjevem YouTube kanalu; kupec lahko povezavo do takega videa
                kopira in deli, zato Mekko zanje ne more zagotoviti zaščite. Videi, naloženi v Mekko, so
                dostopni samo udeležencem tečaja.
              </li>
              <li>
                Udeleženci, ki so potrošniki, imajo pravice po zakonu o varstvu potrošnikov. Za njihovo
                spoštovanje (na primer obveščanje pred sklenitvijo pogodbe in pravico do odstopa, kadar velja)
                odgovarja organizator.
              </li>
            </ul>
          ),
        },
        {
          id: "podatki",
          title: "Osebni podatki udeležencev",
          body: (
            <ul>
              <li>
                Organizator v Mekku vidi podatke svojih udeležencev (ime, uporabniško ime, število oseb,
                opombe ob prijavi, plačilni status, prisotnost). Te podatke sme uporabiti samo za izvedbo
                dogodka, karte ali tečaja in za zakonske obveznosti (na primer račune).
              </li>
              <li>
                Za podatke, ki jih organizator prenese iz Mekka (na primer izvoz seznama v CSV) ali jih od
                udeleženca prejme sam, je organizator samostojni upravljavec in zanje odgovarja po zakonodaji
                o varstvu osebnih podatkov (GDPR).
              </li>
              <li>
                Organizator teh podatkov ne sme uporabljati za oglaševanje ali novice brez izrecne privolitve
                udeleženca, jih ne sme prodajati ali deliti z drugimi in jih mora zavarovati ter izbrisati, ko
                jih ne potrebuje več.
              </li>
              <li>
                Če udeleženec izbriše račun, v Mekku ostane samo anonimiziran zapis prijave (»Izbrisan
                uporabnik«), ker ga organizator lahko potrebuje za račune in evidence.
              </li>
            </ul>
          ),
        },
        {
          id: "vsebine",
          title: "Vsebine in pravice",
          body: (
            <ul>
              <li>
                Organizator ostane imetnik pravic na svojih besedilih, fotografijah in videih. Mekku dovoli,
                da jih brezplačno prikazuje, prilagaja za prikaz (na primer pomanjša sliko) in v Mekku
                priporoča uporabnikom, dokler so objavljene.
              </li>
              <li>
                Organizator potrjuje, da ima za objavljene vsebine vse pravice, in da ima privolitev oseb, ki
                so na fotografijah ali videih prepoznavne.
              </li>
              <li>
                Uporaba vsebin zunaj Mekka (na primer na družbenih omrežjih Mekka) je mogoča samo s posebnim
                dogovorom z organizatorjem.
              </li>
            </ul>
          ),
        },
        {
          id: "moderacija",
          title: "Moderacija in blokada prostora",
          body: (
            <>
              <p>
                Uporabniki lahko prijavijo neprimerno vsebino. Ekipa Mekka lahko skrije posamezen dogodek ali
                tečaj ali začasno blokira prostor, če krši ta dogovor, Pogoje uporabe ali zakon, ali če
                prejmemo utemeljeno prijavo.
              </p>
              <ul>
                <li>Organizator vedno izve, kaj je bilo omejeno in zakaj.</li>
                <li>
                  Med blokado prostor in njegove ponudbe niso vidni javnosti in ne sprejemajo novih prijav.
                  Obstoječi udeleženci obdržijo svoje prijave in dostop do plačanih tečajev.
                </li>
                <li>
                  Če se organizator z odločitvijo ne strinja, nam piše na {OPERATOR.email}. Odločitev bomo
                  ponovno pregledali in odgovorili.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "cena",
          title: "Cena",
          body: (
            <p>
              Mekko za odprtje prostora, objavo ponudb in prijave trenutno ne zaračunava ničesar in ne jemlje
              provizije. Če bi to kdaj spremenili, bomo organizatorja obvestili vsaj 30 dni vnaprej. Plačljive
              storitve bodo veljale samo, če jih organizator sam izbere.
            </p>
          ),
        },
        {
          id: "odgovornost",
          title: "Odgovornost",
          body: (
            <ul>
              <li>
                Za izvedbo, kakovost in varnost dogodkov, kart in tečajev odgovarja organizator. Če tretja
                oseba zaradi organizatorjeve ponudbe ali kršitve tega dogovora uveljavlja zahtevek proti
                Mekku, organizator Mekku povrne nastalo škodo.
              </li>
              <li>
                Mekko se trudi, da aplikacija deluje zanesljivo, ne more pa zagotoviti nepretrganega
                delovanja. Mekko ne odgovarja za izgubljeni dobiček ali posredno škodo, razen če jo povzroči
                namerno ali iz hude malomarnosti.
              </li>
              <li>Organizator naj ima seznam svojih udeležencev tudi izven Mekka (izvoz CSV).</li>
            </ul>
          ),
        },
        {
          id: "prenehanje",
          title: "Trajanje in prenehanje",
          body: (
            <ul>
              <li>
                Dogovor velja, dokler prostor obstaja. Organizator lahko prostor kadar koli zapre. Prej mora
                odpovedati prihodnje termine in urediti vračila z udeleženci.
              </li>
              <li>
                Mekko lahko dogovor odpove z obvestilom 30 dni vnaprej, ob hujši kršitvi pa takoj (blokada
                prostora).
              </li>
              <li>
                Po prenehanju udeleženci obdržijo dostop do že plačanih tečajev, dokler jih organizator ne
                umakne v skladu z obljubo kupcem.
              </li>
            </ul>
          ),
        },
        {
          id: "spremembe",
          title: "Spremembe dogovora, pravo in kontakt",
          body: (
            <>
              <p>
                O bistvenih spremembah obvestimo lastnike prostorov vsaj 15 dni vnaprej. Ob spremembi lastnik
                novi dogovor potrdi v svojem prostoru.
              </p>
              <p>
                Za dogovor velja pravo Republike Slovenije. Spore poskušamo najprej rešiti sporazumno, sicer
                je pristojno sodišče po sedežu upravljavca Mekka.
              </p>
              <p>
                Kontakt: {OPERATOR.name}, {OPERATOR.address}, {OPERATOR.registration}, e-pošta{" "}
                {OPERATOR.email}.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
