"""Saved Excel News rows -> public JSON and a file://-compatible JS snapshot.

Python 3.10+, standard library only. No scraping, uploads, credentials or pip.
Only the simple input cells on News are read. Formulas are rejected, not evaluated.
"""
from __future__ import annotations

import argparse
from hashlib import sha256
from datetime import date, datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re
import sys
import tempfile
from urllib.parse import quote, unquote, urlsplit
from urllib.request import url2pathname
import xml.etree.ElementTree as ET
from zipfile import BadZipFile, ZipFile
import posixpath

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_WORKBOOK = ROOT / 'content' / 'News.xlsx'
HEADERS = ['startDate', 'endDate', 'titleEn', 'titleJa', 'summaryEn', 'summaryJa', 'url']
NS = {'s': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
REL = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id'
JST = timezone(timedelta(hours=9))
ATTACHMENT_EXTENSIONS = {'.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx',
                         '.txt', '.csv', '.zip', '.png', '.jpg', '.jpeg', '.webp'}


class InputError(ValueError):
    pass


def read_news_rows(workbook: Path):
    """Read ordinary XLSX scalar cells, shared/inline strings and Excel date mode."""
    with ZipFile(workbook) as archive:
        book = ET.fromstring(archive.read('xl/workbook.xml'))
        properties = book.find('s:workbookPr', NS)
        date1904 = properties is not None and properties.get('date1904') in ('1', 'true')
        sheet = next((s for s in book.findall('s:sheets/s:sheet', NS)
                      if s.get('name') == 'News'), None)
        if sheet is None:
            raise InputError('Worksheet "News" is missing.')
        rels = ET.fromstring(archive.read('xl/_rels/workbook.xml.rels'))
        target = next((r.get('Target') for r in rels if r.get('Id') == sheet.get(REL)), None)
        if not target:
            raise InputError('Cannot locate the News worksheet.')
        target = target.lstrip('/') if target.startswith('/') else posixpath.normpath('xl/' + target)
        strings = []
        if 'xl/sharedStrings.xml' in archive.namelist():
            shared = ET.fromstring(archive.read('xl/sharedStrings.xml'))
            strings = [''.join(t.text or '' for t in si.findall('.//s:t', NS)) for si in shared]
        document = ET.fromstring(archive.read(target))
        rows = []
        for row in document.findall('s:sheetData/s:row', NS):
            cells = {}
            for cell in row.findall('s:c', NS):
                column = re.sub(r'\d', '', cell.get('r', ''))
                value = cell.find('s:v', NS)
                raw = value.text if value is not None and value.text else ''
                kind = cell.get('t')
                if kind == 'inlineStr':
                    raw = ''.join(t.text or '' for t in cell.findall('s:is//s:t', NS))
                elif kind == 's':
                    raw = strings[int(raw)] if raw else ''
                elif kind == 'b':
                    raw = 'Yes' if raw == '1' else 'No'
                formula = cell.find('s:f', NS) is not None
                cells[column] = (raw, formula)
            rows.append((int(row.get('r', len(rows) + 1)), cells))
    if not rows or rows[0][0] != 1:
        raise InputError('News headers must be on row 1.')
    columns = {}
    for column, (value, formula) in rows[0][1].items():
        name = str(value).strip()
        if name in columns:
            raise InputError(f'Duplicate column header: {name}')
        if name:
            columns[name] = column
    missing = set(HEADERS) - columns.keys()
    if missing:
        raise InputError('Missing headers: ' + ', '.join(sorted(missing)))
    return [(number, {h: cells.get(columns[h], ('', False)) for h in HEADERS})
            for number, cells in rows[1:]], date1904


def iso_date(value, field, date1904=False):
    value = str(value).strip()
    try:
        if re.fullmatch(r'\d+(?:\.\d+)?', value):
            serial = float(value)
            if serial != int(serial):
                raise ValueError('Use a date without a time component.')
            if date1904:
                return (date(1904, 1, 1) + timedelta(days=serial)).isoformat()
            if serial == 60:
                raise ValueError('Excel serial 60 is not a real calendar date.')
            return (date(1899, 12, 31) + timedelta(days=serial - (serial > 60))).isoformat()
        if re.fullmatch(r'\d{4}-\d{2}-\d{2}', value):
            return date.fromisoformat(value).isoformat()
        # ISO dates stored with XLSX cell type d by some spreadsheet applications.
        if re.fullmatch(r'\d{4}-\d{2}-\d{2}T00:00:00(?:\.0+)?Z?', value):
            return date.fromisoformat(value[:10]).isoformat()
    except (ValueError, OverflowError) as error:
        raise InputError(f'{field}: invalid date ({value}). {error}') from error
    raise InputError(f'{field}: enter a saved Excel date or YYYY-MM-DD ({value or "blank"}).')


def prepare_link(value, attachments, website_dir):
    """Turn an explicitly named attachment into a portable website-relative URL.

    Collect bytes now; write them only after every workbook row validates.
    No computer-specific path is written into the public JSON.
    """
    value = value.strip().strip('"')
    if not value:
        return '', 'web'
    is_windows_path = bool(re.match(r'^[A-Za-z]:[\\/]', value))
    parsed = urlsplit(value) if not is_windows_path else None
    if parsed and parsed.scheme.lower() in ('http', 'https'):
        if not parsed.hostname or any(c.isspace() for c in value):
            raise InputError('url: use a complete http(s) URL without spaces.')
        return value, 'pdf' if parsed.path.lower().endswith('.pdf') else 'web'
    fragment = ''
    if is_windows_path:
        source = Path(value)
    elif parsed and parsed.scheme.lower() == 'file':
        if parsed.netloc not in ('', 'localhost'):
            raise InputError('url: use a local file, not a network share.')
        source = Path(url2pathname(parsed.path))
    elif parsed and parsed.scheme:
        raise InputError('url: use an http(s) URL, a local attachment path, or files/filename.pdf.')
    else:
        portable = value.replace('\\', '/')
        if portable.startswith('//'):
            raise InputError('url: use a local file, not a network share.')
        parsed = urlsplit(portable)
        relative = unquote(parsed.path).removeprefix('./').lstrip('/')
        parts = relative.split('/')
        if not relative or any(p in ('', '.', '..') or ':' in p for p in parts):
            raise InputError('url: use a file inside website, for example files/seminar.pdf.')
        source = website_dir / Path(*parts)
        if not source.is_file() and len(parts) == 1:
            source = ROOT / parts[0]
        if parsed.query:
            raise InputError('url: local attachment paths do not need query parameters.')
        fragment = parsed.fragment
    try:
        source = source.expanduser().resolve(strict=True)
    except OSError as error:
        raise InputError(f'url: attachment not found: {source}') from error
    if not source.is_file():
        raise InputError(f'url: attachment is not a file: {source}')
    suffix = source.suffix.lower()
    if suffix not in ATTACHMENT_EXTENSIONS:
        raise InputError('url: unsupported attachment type. Use PDF, Office documents, images, TXT, CSV or ZIP.')
    try:
        payload = source.read_bytes()
    except OSError as error:
        raise InputError(f'url: cannot read attachment: {source}') from error
    try:
        relative = source.relative_to(website_dir.resolve()).as_posix()
    except ValueError:
        stem = re.sub(r'[^A-Za-z0-9._-]+', '-', source.stem).strip('.-')[:80] or 'attachment'
        relative = f'files/{stem}-{sha256(payload).hexdigest()[:12]}{suffix}'
    attachments[relative] = payload
    url = quote(relative, safe='/')
    if fragment:
        url += '#' + quote(fragment, safe='=&')
    return url, 'pdf' if suffix == '.pdf' else 'web'


def normalize_rows(rows, date1904=False, attachments=None, website_dir=None):
    records, seen, errors = [], set(), []
    attachments = attachments if attachments is not None else {}
    website_dir = Path(website_dir) if website_dir else ROOT / 'website'
    for number, cells in rows:
        raw = {key: str(value[0]).strip() for key, value in cells.items()}
        if not any(raw.values()) and not any(v[1] for v in cells.values()):
            continue
        try:
            for field, (_, formula) in cells.items():
                if formula:
                    raise InputError(f'{field}: use a literal value, not a formula.')
            start = iso_date(raw['startDate'], 'startDate', date1904)
            end = iso_date(raw['endDate'] or start, 'endDate', date1904)
            if end < start:
                raise InputError('endDate must be on or after startDate.')
            if not raw['titleEn'] and not raw['titleJa']:
                raise InputError('Provide titleEn or titleJa.')
            url, link_format = prepare_link(raw['url'], attachments, website_dir)
            key = (url if url else 'no-url\n' + raw['titleEn'] + '\n' + raw['titleJa']) + '\n' + start
            if key in seen:
                raise InputError('Duplicate item: the same link (or titles without a link) and startDate already appear in another row.')
            seen.add(key)
            record = dict(raw, url=url, id='news-' + sha256(key.encode('utf-8')).hexdigest()[:16],
                          startDate=start, endDate=end,
                          format=link_format)
            for en, ja in [('titleEn', 'titleJa'), ('summaryEn', 'summaryJa')]:
                record[en], record[ja] = raw[en] or raw[ja], raw[ja] or raw[en]
            records.append(record)
        except (ValueError, OverflowError) as error:
            errors.append(f'News row {number}: {error}')
    if errors:
        raise InputError('\n'.join(errors))
    # Python's stable sort preserves worksheet row order for equal dates.
    records.sort(key=lambda r: r['startDate'], reverse=True)
    return records


def atomic_write(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    name = None
    try:
        with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as file:
            name = file.name
            file.write(content)
        os.replace(name, path)
    finally:
        if name and Path(name).exists():
            Path(name).unlink()


def export_dataset(records, destination, workbook_name, attachments=None):
    dataset = {'schemaVersion': 2, 'source': workbook_name + ' / News', 'news': records}
    serialized = json.dumps(dataset, ensure_ascii=False, indent=2)
    # Escape HTML delimiters in the generated JavaScript as well as U+2028/2029.
    safe_js = serialized.replace('<', '\\u003c').replace('>', '\\u003e').replace('&', '\\u0026').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
    outputs = {}
    for relative, content in (attachments or {}).items():
        target = destination / relative
        if not target.resolve().is_relative_to(destination.resolve()):
            raise InputError('Attachment destination is outside the website folder.')
        outputs[target] = content
    outputs.update({destination / 'data' / 'news.json': (serialized + '\n').encode('utf-8'),
                    destination / 'news-data.js': ('// Generated by update_news.py from the local news workbook.\nwindow.arcNewsFallback = ' + safe_js + ';\n').encode('utf-8')})
    previous = {p: p.read_bytes() if p.exists() else None for p in outputs}
    if destination.resolve() == (ROOT / 'website').resolve():
        for p, content in previous.items():
            if content is not None and p.name in ('news.json', 'news-data.js'):
                atomic_write(ROOT / 'archive' / 'backups' / 'news-latest' / p.name, content)
    try:
        for p, content in outputs.items():
            if previous[p] != content:
                atomic_write(p, content)
    except OSError:
        for p, content in previous.items():
            if content is not None:
                atomic_write(p, content)
            elif p.exists():
                p.unlink()
        raise
    return dataset


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--workbook', type=Path, default=DEFAULT_WORKBOOK)
    parser.add_argument('--output-dir', type=Path, default=ROOT / 'website')
    parser.add_argument('--check', action='store_true', help='Validate only; do not write website data.')
    parser.add_argument('--no-pause', action='store_true', help=argparse.SUPPRESS)
    args = parser.parse_args()
    try:
        rows, mode = read_news_rows(args.workbook)
        attachments = {}
        records = normalize_rows(rows, mode, attachments=attachments)
        if not args.check:
            export_dataset(records, args.output_dir, args.workbook.name, attachments)
        today = datetime.now(JST).date().isoformat()
        upcoming = sum(r['endDate'] >= today for r in records)
        print(f'{"Validated" if args.check else "Updated"}: {len(records)} items. All rows are included.')
        print(f'Upcoming: {upcoming}. Past activities: {len(records) - upcoming}. Homepage: latest 3 by startDate.')
        if attachments:
            print(f'Local attachments: {len(attachments)}. Portable links are included in the generated data.')
        if not args.check:
            print('Created data/news.json and news-data.js. Open or refresh the homepage / News page.')
        return 0
    except (InputError, OSError, BadZipFile, ET.ParseError, KeyError, IndexError) as error:
        print('UPDATE FAILED. The previous website data were retained.\n' + str(error), file=sys.stderr)
        return 1


if __name__ == '__main__':
    sys.exit(main())
