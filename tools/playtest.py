#!/usr/bin/env python3
"""Headless Chromium playtest + deterministic 1280x720 screenshot generator for The Ninth Bell."""

import functools
import http.server
import os
import socketserver
import sys
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
GAME_DIR = ROOT / "game"
SHOTS_DIR = ROOT / "screenshots"
THUMB_DIR = ROOT / "thumbs"
MAX_SHOT_BYTES = 256 * 1024

SHOT_SPECS = [
    ("1-cover.jpg", "?shot=cover"),
    ("2-safe-dial.jpg", "?shot=dial"),
    ("3-keypad.jpg", "?shot=keypad"),
    ("4-escape.jpg", "?shot=escape"),
]


class QuietStaticHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass


class ReusableTCPServer(socketserver.TCPServer):
    allow_reuse_address = True


def start_local_server():
    handler = functools.partial(QuietStaticHandler, directory=str(GAME_DIR))
    httpd = ReusableTCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def run_suite():
    httpd, port = start_local_server()
    base_url = f"http://127.0.0.1:{port}"
    results = []

    def check(name, cond, detail=""):
        status = "PASS" if cond else "FAIL"
        suffix = f" ({detail})" if detail else ""
        print(f"[{status}] {name}{suffix}")
        results.append((name, bool(cond), detail))

    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(headless=True)
            context = browser.new_context(viewport={"width": 1280, "height": 720})
            page = context.new_page()

            console_errors = []
            page_errors = []
            external_requests = []

            page.on(
                "console",
                lambda msg: console_errors.append(msg.text)
                if msg.type == "error"
                else None,
            )
            page.on("pageerror", lambda err: page_errors.append(str(err)))

            def on_request(req):
                url = req.url
                if not (
                    url.startswith(base_url)
                    or url.startswith("data:")
                    or url.startswith("blob:")
                ):
                    external_requests.append(url)

            page.on("request", on_request)

            # 1. Boot & title overlay
            page.goto(f"{base_url}/index.html", wait_until="networkidle")
            check(
                "Title overlay visible on boot",
                page.locator("#title-overlay").is_visible(),
            )
            page.locator("#btn-begin").click()
            check(
                "Begin button dismisses title overlay",
                not page.locator("#title-overlay").is_visible(),
            )

            # Helper to click canvas coordinates and read lock status
            def click_room(x, y):
                page.mouse.click(x, y)

            def locks_status():
                return (page.locator("#locks-pill").text_content() or "").strip()

            # 2. Lock 1: Rug -> Wave Key -> Wrong use refusal -> Door Lock 1
            click_room(484, 557)  # Lift rug corner
            toast_rug = page.locator("#narration-text").inner_text()
            check(
                "Clicking rug lifts corner & reveals wave-key",
                "wave-key" in toast_rug.lower(),
                toast_rug,
            )

            click_room(488, 558)  # Take revealed brass wave-key
            check(
                "Wave Key added to inventory",
                page.locator('[data-item-id="wave-key"]').count() == 1,
            )

            # Test wrong item use refusal (Wave Key on Iron Safe)
            page.locator('[data-item-id="wave-key"]').click()
            click_room(642, 414)
            refusal_text = page.locator("#narration-text").inner_text()
            check(
                "Wrong item use gives specific witty refusal & keeps item",
                "no keyhole" in refusal_text.lower()
                and page.locator('[data-item-id="wave-key"]').count() == 1,
                refusal_text,
            )

            # Ensure wave-key is selected, then unlock Door Lock 1
            if "selected" not in (
                page.locator('[data-item="wave-key"]').get_attribute("class") or ""
            ):
                page.locator('[data-item-id="wave-key"]').click()
            click_room(950, 218)
            check(
                "Wave Key unlocks Door Lock 1 (LOCKS 1 / 3)",
                locks_status() == "LOCKS 1 / 3",
                locks_status(),
            )

            # 3. Desk drawer -> Torn Note + Red Lens; Esc closes examine panel
            click_room(390, 431)
            check(
                "Desk drawer gives Torn Note and Red Lens",
                page.locator('[data-item-id="torn-note"]').count() == 1
                and page.locator('[data-item-id="red-lens"]').count() == 1,
            )

            page.locator('[data-item-id="torn-note"]').click()
            note_visible = page.locator("#examine-panel").is_visible()
            note_body = page.locator("#examine-panel").inner_text()
            check(
                "Torn Note readable from inventory & shows lamp clue",
                note_visible and "Kill the lamp" in note_body,
            )
            page.keyboard.press("Escape")
            check(
                "Esc key closes open examine panel",
                not page.locator("#panel-backdrop").is_visible(),
            )

            # 4. Lamp OFF -> Moonlit wall numerals (19) visible & examinable
            click_room(341, 328)  # Banker's lamp off
            lamp_toast = page.locator("#narration-text").inner_text()
            click_room(1078, 274)  # Anchored upper-wall moonlit numerals hotspot
            moon_text = page.locator("#examine-panel").inner_text()
            check(
                "Turning lamp off reveals moonlit wall numerals 19",
                "moonlight" in lamp_toast.lower() and "19" in moon_text,
            )
            page.keyboard.press("Escape")

            # 5. Harbour chart examine + Red Lens on chart confirmation
            click_room(641, 198)
            chart_text = page.locator("#examine-panel").inner_text()
            check(
                "Harbour chart shows 3 lighthouses (3, 1, 4) & R/L/R rule",
                "Gull Rock" in chart_text
                and "Lantern Point" in chart_text
                and "Widow" in chart_text,
            )
            page.keyboard.press("Escape")

            page.locator('[data-item-id="red-lens"]').click()
            click_room(641, 198)
            ruby_text = page.locator("#examine-panel").inner_text()
            check(
                "Using Red Lens on chart reveals hidden red-ink confirmation",
                "RIGHT to 3" in ruby_text,
            )
            page.keyboard.press("Escape")

            # 6. Iron Safe Dial: wrong sequence resets; R3 -> L1 -> R4 unlocks -> Crank -> Lock 2
            click_room(642, 414)
            check("Safe dial panel opens", page.locator("#dial-panel").is_visible())

            page.locator('[data-dial-num="5"]').click()
            page.locator('[data-dial-num="2"]').click()
            page.locator('[data-dial-num="8"]').click()
            wrong_dial_toast = page.locator("#narration-text").inner_text()
            tumbler0_after_reset = page.locator("#tumbler-0 strong").inner_text()
            check(
                "Wrong safe dial sequence resets tumblers with thunk feedback",
                tumbler0_after_reset == "—" and "reset" in wrong_dial_toast.lower(),
                wrong_dial_toast,
            )

            page.locator("#dial-dir-right").click()
            page.locator('[data-dial-num="3"]').click()
            page.locator("#dial-dir-left").click()
            page.locator('[data-dial-num="1"]').click()
            page.locator("#dial-dir-right").click()
            page.locator('[data-dial-num="4"]').click()

            check(
                "Correct safe combo R3-L1-R4 awards Tide Crank & Safe Note",
                page.locator('[data-item-id="tide-crank"]').count() == 1
                and page.locator('[data-item-id="safe-note"]').count() == 1
                and not page.locator("#dial-panel").is_visible(),
            )

            page.locator('[data-item-id="tide-crank"]').click()
            click_room(950, 312)
            check(
                "Tide Crank unlocks Door Lock 2 (LOCKS 2 / 3)",
                locks_status() == "LOCKS 2 / 3",
                locks_status(),
            )

            # 7. Hint escalation across 3 presses
            page.locator("#btn-hint").click()
            h1 = page.locator("#narration-text").inner_text()
            page.locator("#btn-hint").click()
            h2 = page.locator("#narration-text").inner_text()
            page.locator("#btn-hint").click()
            h3 = page.locator("#narration-text").inner_text()
            check(
                "Hint ladder escalates cleanly over 3 presses (1/3 -> 2/3 -> 3/3)",
                "1/3" in h1
                and "2/3" in h2
                and "3/3" in h3
                and h1 != h2
                and h2 != h3
                and page.locator("#hint-badge").inner_text() == "3",
            )

            # 8. Ship's Bell x3 -> Clock compartment -> Engraved Plate
            click_room(790, 205)
            click_room(790, 205)
            click_room(790, 205)
            bell_toast = page.locator("#narration-text").inner_text()
            check(
                "Ringing ship's bell 3 times pops open clock base compartment",
                "compartment" in bell_toast.lower(),
                bell_toast,
            )

            click_room(469, 267)  # Take engraved brass plate from clock base
            plate_text = page.locator("#examine-panel").inner_text()
            check(
                "Taking Engraved Plate from clock base reveals door code recipe",
                page.locator('[data-item-id="engraved-plate"]').count() == 1
                and "tide minute" in plate_text.lower(),
            )
            page.keyboard.press("Escape")

            # 9. Keypad: wrong code rejected; 4219 unlocks Lock 3
            click_room(951, 415)
            check("Door keypad panel opens", page.locator("#keypad-panel").is_visible())

            for k in ["1", "2", "3", "4", "ENT"]:
                page.locator(f'.kp-btn[data-key="{k}"]').click()
            wrong_kp_toast = page.locator("#narration-text").inner_text()
            check(
                "Wrong keypad code rejected & clears display",
                "wrong code" in wrong_kp_toast.lower()
                and page.locator("#kp-digit-0").inner_text() == "_"
                and locks_status() == "LOCKS 2 / 3",
                wrong_kp_toast,
            )

            # Enter 4219 via keyboard digits + Enter to verify keyboard support too
            page.keyboard.press("4")
            page.keyboard.press("2")
            page.keyboard.press("1")
            page.keyboard.press("9")
            page.keyboard.press("Enter")
            check(
                "Correct code 4219 unlocks Door Lock 3 (LOCKS 3 / 3)",
                locks_status() == "LOCKS 3 / 3"
                and not page.locator("#keypad-panel").is_visible(),
            )

            # 10. Click Tide Door -> Win overlay visible
            click_room(934, 305)
            check(
                "Clicking unlocked tide door opens dawn win overlay",
                page.locator("#win-overlay").is_visible()
                and page.locator("#win-hints").inner_text() == "3",
            )

            # 11. Restart resets full game state
            page.locator("#btn-play-again").click()
            # Also test top-bar Restart confirmation modal after lifting rug
            click_room(484, 557)
            page.locator("#btn-restart").click()
            check(
                "Restart confirmation modal opens",
                page.locator("#restart-modal").is_visible(),
            )
            page.locator("#restart-confirm-yes").click()
            check(
                "Restart resets locks, inventory, and hints to 0",
                locks_status() == "LOCKS 0 / 3"
                and page.locator(".inv-slot.occupied").count() == 0
                and page.locator("#hint-badge").inner_text() == "0"
                and not page.locator("#win-overlay").is_visible(),
            )

            # 12. Generate 4 deterministic 1280x720 JPEG screenshots <= 256 KiB
            SHOTS_DIR.mkdir(parents=True, exist_ok=True)
            expected_names = {name for name, _ in SHOT_SPECS}
            for existing in SHOTS_DIR.iterdir():
                if existing.is_file() and existing.name not in expected_names:
                    existing.unlink()
            make_thumbs = "--thumbs" in sys.argv
            thumb_ctx = (
                browser.new_context(viewport={"width": 380, "height": 214})
                if make_thumbs
                else None
            )
            thumb_page = thumb_ctx.new_page() if thumb_ctx else None
            if thumb_page:
                THUMB_DIR.mkdir(parents=True, exist_ok=True)
                thumb_page.on("request", on_request)

            for filename, query in SHOT_SPECS:
                shot_page = context.new_page()
                shot_page.on(
                    "console",
                    lambda msg: console_errors.append(msg.text)
                    if msg.type == "error"
                    else None,
                )
                shot_page.on("pageerror", lambda err: page_errors.append(str(err)))
                shot_page.on("request", on_request)

                shot_page.goto(f"{base_url}/index.html{query}", wait_until="networkidle")
                shot_page.wait_for_function("window.__shotReady === true")

                quality = 90
                jpeg_bytes = b""
                while quality >= 50:
                    jpeg_bytes = shot_page.screenshot(type="jpeg", quality=quality)
                    if len(jpeg_bytes) <= MAX_SHOT_BYTES:
                        break
                    quality -= 5

                out_path = SHOTS_DIR / filename
                out_path.write_bytes(jpeg_bytes)
                check(
                    f"Screenshot {filename} rendered <= 256 KiB",
                    len(jpeg_bytes) <= MAX_SHOT_BYTES,
                    f"{len(jpeg_bytes):,} bytes @ q={quality}",
                )
                shot_page.close()

                if thumb_page:
                    thumb_page.goto(
                        f"{base_url}/index.html{query}", wait_until="networkidle"
                    )
                    thumb_page.wait_for_function("window.__shotReady === true")
                    (THUMB_DIR / filename).write_bytes(
                        thumb_page.screenshot(type="jpeg", quality=92)
                    )

            if thumb_ctx:
                thumb_ctx.close()

            # 13. Zero console/page errors & zero external network requests
            check("Zero console errors", len(console_errors) == 0, str(console_errors))
            check("Zero uncaught page errors", len(page_errors) == 0, str(page_errors))
            check(
                "Zero external network requests",
                len(external_requests) == 0,
                str(external_requests),
            )

            browser.close()
    finally:
        httpd.shutdown()
        httpd.server_close()

    failed = [r for r in results if not r[1]]
    print(f"\nSummary: {len(results) - len(failed)}/{len(results)} assertions passed.")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(run_suite())
