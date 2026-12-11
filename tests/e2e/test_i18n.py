"""Französische Übersetzung und Kompatibilität mit Runden/Links aus der Version davor."""
import json, re, urllib.parse
from pathlib import Path
import pytest

FIX = json.loads((Path(__file__).resolve().parents[1] / "fixtures" / "v1.json").read_text())


def login(pg, base_url, seed=None):
    pg.goto(f"{base_url}orga/?test")
    pg.evaluate("localStorage.clear(); sessionStorage.clear()")
    if seed:
        pg.evaluate("db => localStorage.setItem('wichtel-test-db', JSON.stringify(db))", seed)
    pg.reload()
    pg.click("#login")
    pg.wait_for_selector("#newg")


def msg_of(pg, person):
    href = pg.get_attribute(f'a[data-wa="{person}"]', "href")
    return urllib.parse.unquote(href.split("text=")[1])


def test_spielleitung_auf_franzoesisch(page, base_url):
    login(page, base_url)
    assert page.inner_text("header h1") == "Meine Wichtel-Runden"
    page.select_option("#lang", "fr")
    assert page.inner_text("header h1") == "Mes groupes Secret Santa"
    assert page.inner_text("#newg") == "+ Nouveau groupe"
    assert page.evaluate("document.documentElement.lang") == "fr"
    page.reload()
    page.wait_for_selector("#newg")
    assert page.inner_text("#newg") == "+ Nouveau groupe", "Sprachwahl bleibt nach Neuladen"
    page.click("#newg")
    assert "Qui participe" in page.inner_text("#gbody")
    assert page.input_value("#g-lang") == "fr", "neue Runde übernimmt die Sprache der Oberfläche"
    page.fill("#g-org", "Lisa")
    page.fill("#name", "Anna, Ben, Clara")
    page.click("#addf button")
    page.click("#go")
    assert "Le tirage n° 1" in page.inner_text("#distBox")
    assert msg_of(page, "Anna").startswith("Bonjour Anna ! 🎁")
    assert not re.search(r"\b(Runde|Auslosung|verschickt|Kopieren)\b", page.inner_text("main")), "keine deutschen Reste"


def test_sprache_pro_person(page, context, base_url):
    login(page, base_url)
    page.click("#newg")
    page.fill("#g-org", "Lisa")
    page.fill("#name", "Anna, Ben, Clara")
    page.click("#addf button")
    page.click("#go")
    assert page.input_value('[data-mlang="Clara"]') == "de"
    page.select_option('[data-mlang="Clara"]', "fr")
    assert msg_of(page, "Clara").startswith("Bonjour Clara !")
    assert msg_of(page, "Anna").startswith("Hallo Anna!"), "andere Personen bleiben deutsch"
    assert "Per WhatsApp senden" in page.inner_text("#distBox"), "Oberfläche bleibt deutsch"
    clara = re.search(r"https?://\S+", msg_of(page, "Clara")).group(0)
    anna = re.search(r"https?://\S+", msg_of(page, "Anna")).group(0)
    g = context.new_page()
    g.goto(clara)
    assert g.inner_text("h1") == "Bonjour Clara !", "Gastseite öffnet in der Sprache aus dem Link"
    g.click("#openEnv")
    g.wait_for_timeout(1500)
    assert "Tu offres un cadeau à" in g.inner_text("#after")
    g2 = context.new_page()
    g2.goto(anna)
    assert g2.inner_text("h1") == "Hallo Anna!"


def test_gast_wechselt_sprache_ohne_neu_zu_oeffnen(page, base_url):
    page.goto(f"{base_url}#w-{FIX['guestTokens']['Anna']}")
    page.click("#openEnv")
    page.wait_for_timeout(1500)
    page.select_option("#lang", "fr")
    assert page.inner_text("h1") == "Bonjour Anna !"
    after = page.inner_text("#after")
    assert f"Tu offres un cadeau à {FIX['expected']['Anna']}" in after, "Ergebnis bleibt offen"
    assert "Tirage n° 2 du 22.11.2026" in after
    page.select_option("#lang", "de")
    assert page.inner_text("h1") == "Hallo Anna!"


def test_franzoesischer_browser(browser, base_url):
    ctx = browser.new_context(locale="fr-FR", viewport={"width": 390, "height": 844})
    pg = ctx.new_page()
    pg.goto(base_url)
    assert pg.inner_text("h1") == "Joyeux Noël !"
    pg.goto(f"{base_url}orga/?test")
    pg.wait_for_selector("#login")
    assert pg.inner_text("#login") == "Connexion de test"
    ctx.close()


def test_alte_runde_funktioniert_weiter(page, context, base_url):
    """Runde aus der Version vor der Übersetzung (ohne Sprachfelder) – wie sie in Firestore liegt."""
    g = FIX["group"]
    assert "lang" not in g and "langs" not in g, "Testdaten stammen aus der alten Version"
    old = g
    login(page, base_url, seed={"test-user": {"groups": {old["id"]: old}}})
    page.wait_for_selector(".gcard")
    card = page.inner_text(".grid")
    assert "Familie 2026" in card and "Auslosung Nr. 2 · 1 von 4 verschickt" in card
    page.click(f'[data-open="{old["id"]}"]')
    dist = page.inner_text("#distBox")
    assert "Auslosung Nr. 2 vom 22.11.2026 ist fertig." in dist
    assert page.input_value('[data-mlang="Jürgen"]') == "de", "alte Runden schreiben deutsch"
    assert page.is_checked('[data-sent="Anna"]')
    # Neu erzeugte Links zeigen dasselbe Ergebnis wie die alten
    for person, expected in FIX["expected"].items():
        link = re.search(r"https?://\S+", msg_of(page, person)).group(0)
        gp = context.new_page()
        gp.goto(link)
        gp.click("#openEnv")
        gp.wait_for_timeout(1300)
        assert f"Du beschenkst {expected}." in gp.inner_text("#after"), person
        gp.close()
    # Gerät herumreichen geht auch mit der alten Runde
    page.click('[data-mode="phone"]')
    page.click('[data-env="Ben"]')
    page.fill("#pin", "4321")
    page.click("#sheet button[type=submit]")
    page.wait_for_timeout(300)
    assert FIX["expected"]["Ben"] in page.inner_text("#sheet .big")


@pytest.mark.parametrize("person", list(FIX["guestTokens"]))
def test_alte_gast_links_funktionieren_weiter(page, base_url, person):
    page.goto(f"{base_url}#w-{FIX['guestTokens'][person]}")
    assert page.inner_text("h1") == f"Hallo {person}!"
    page.click("#openEnv")
    page.wait_for_timeout(1300)
    assert f"Du beschenkst {FIX['expected'][person]}." in page.inner_text("#after")


def test_franzoesisch_passt_auf_kleine_handys(page, base_url):
    page.set_viewport_size({"width": 360, "height": 740})
    login(page, base_url)
    page.select_option("#lang", "fr")
    page.wait_for_function("document.querySelector('header h1')?.textContent === 'Mes groupes Secret Santa'")
    page.wait_for_timeout(500)  # Liste zeichnet nach dem ersten Laden noch einmal neu
    sel = h1 = None
    for _ in range(10):
        sel, h1 = page.locator("header .langsel").bounding_box(), page.locator("header h1").bounding_box()
        if sel and h1:
            break
        page.wait_for_timeout(100)
    assert sel["y"] + sel["height"] <= h1["y"], "Sprachauswahl darf den Titel nicht verdecken"
    page.click("#newg")
    page.fill("#g-org", "Lisa")
    page.fill("#name", "Anna, Benoît, Jean-Baptiste")
    page.click("#addf button")
    page.click("#go")
    for el in page.locator("a.wa, .dist button, .dist select").element_handles():
        assert page.evaluate("e => e.scrollWidth <= e.clientWidth + 1", el), "Beschriftung passt nicht in den Knopf"
    assert page.evaluate("document.documentElement.scrollWidth") <= 360
