#!/usr/bin/env python3
"""Tools arsip One Piece kru Sunny-go — setoran Franky, dipakai kru menambah chapter.

Pakai:
  python3 tools.py validate
  python3 tools.py add 1202 "Judul" 2026-12-20 "Ringkasan orisinal 3-5 kalimat."
Data hanya metadata + ringkasan orisinal; tanpa panel/dialog/aset resmi.
"""
import json
import sys
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

HERE = Path(__file__).resolve().parent
DATA = HERE / "data.json"
OFFICIAL = "https://mangaplus.shueisha.co.jp/titles/100020"
REQUIRED = ("number", "title", "release_date", "status", "url", "verified", "summary")


def load(path=DATA):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def validate_chapters(path=DATA):
    data = load(path)
    chapters = data.get("chapters") if isinstance(data, dict) else data
    if not isinstance(chapters, list):
        raise ValueError("data.json harus memuat daftar chapters")
    seen = set()
    for c in chapters:
        for field in REQUIRED:
            if field not in c:
                raise ValueError(f"Chapter {c.get('number')}: field {field} hilang")
        n, title, url = c.get("number"), c.get("title"), c.get("url")
        if not isinstance(n, int) or n < 1 or n in seen:
            raise ValueError(f"Nomor chapter tidak valid/duplikat: {n}")
        if not isinstance(title, str) or not title.strip():
            raise ValueError(f"Judul chapter {n} kosong")
        if not isinstance(url, str) or urlparse(url).scheme != "https":
            raise ValueError(f"URL chapter {n} harus HTTPS")
        date.fromisoformat(c["release_date"])  # melempar ValueError bila tanggal rusak
        if len(c["summary"].strip()) < 80:
            raise ValueError(f"Ringkasan chapter {n} terlalu pendek (target 3-5 kalimat)")
        seen.add(n)
    numbers = sorted(seen)
    if numbers != list(range(numbers[0], numbers[-1] + 1)):
        raise ValueError(f"Nomor chapter tidak berurutan: {numbers}")
    return chapters


def tambah(nomor, judul, tanggal, ringkasan, path=DATA):
    p = Path(path)
    data = load(p)
    assert isinstance(data.get("chapters"), list), "Format chapters salah"
    assert isinstance(nomor, int) and nomor > 0
    assert judul.strip() and ringkasan.strip(), "Judul/ringkasan wajib"
    assert all(c["number"] != nomor for c in data["chapters"]), "Nomor sudah ada"
    data["chapters"].append({
        "number": nomor,
        "title": judul.strip(),
        "release_date": tanggal,
        "status": "terbit",
        "url": OFFICIAL,
        "verified": False,
        "summary": ringkasan.strip(),
    })
    data["chapters"].sort(key=lambda c: c["number"])
    p.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return nomor


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "validate"
    if cmd == "validate":
        chapters = validate_chapters()
        print(f"VALID: {len(chapters)} chapter {chapters[0]['number']}-{chapters[-1]['number']}")
    elif cmd == "add":
        n = tambah(int(sys.argv[2]), sys.argv[3], sys.argv[4], sys.argv[5])
        validate_chapters()
        print(f"Chapter {n} ditambahkan dan tervalidasi. Tandai verified=true hanya setelah cek sumber resmi.")
    else:
        print(__doc__)
        sys.exit(2)
