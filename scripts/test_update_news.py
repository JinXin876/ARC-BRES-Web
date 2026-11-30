"""Run: python -m unittest discover -s scripts -p test_*.py"""
from pathlib import Path
import json
import subprocess
import sys
import tempfile
import unittest
from urllib.parse import unquote
from unittest.mock import patch
import xml.etree.ElementTree as ET
from zipfile import ZipFile

import update_news as news

FIXTURE_WORKBOOK = news.ROOT / 'archive/backups/before-unified-update/MasterList.xlsx'

class NewsWorkflowTests(unittest.TestCase):
    def setUp(self):
        self.rows, self.date1904 = news.read_news_rows(FIXTURE_WORKBOOK)

    def fixture_row(self, **changes):
        values = dict(startDate='2099-01-01', endDate='',
                      titleEn='Future test event', titleJa='', summaryEn='<b>Text only</b>',
                      summaryJa='', url='https://example.org/event.pdf')
        values.update(changes)
        return {h: (values.get(h, ''), False) for h in news.HEADERS}

    def test_existing_workbook_and_dates(self):
        records = news.normalize_rows(self.rows, self.date1904)
        self.assertEqual(len(records), 10)
        self.assertEqual(records[0]['startDate'], '2026-07-23')
        self.assertTrue(records[0]['titleEn'].startswith('Center Seminar'))
        self.assertEqual(len({r['id'] for r in records}), 10)
        self.assertTrue({'published', 'visible', 'showOnHome', 'category'}.isdisjoint(records[0]))

    def test_future_row_and_language_fallback(self):
        records = news.normalize_rows([(12, self.fixture_row())])
        self.assertEqual(records[0]['endDate'], '2099-01-01')
        self.assertEqual(records[0]['titleJa'], records[0]['titleEn'])
        self.assertEqual(records[0]['format'], 'pdf')

    def test_link_is_optional_and_unlinked_records_are_distinct(self):
        rows = [(2, self.fixture_row(url='', startDate='2026-12-23', titleEn='Test', titleJa='Test')),
                (3, self.fixture_row(url='', startDate='2026-12-23', titleEn='Other event'))]
        records = news.normalize_rows(rows)
        self.assertEqual(len(records), 2)
        self.assertEqual(records[0]['url'], '')
        self.assertNotEqual(records[0]['id'], records[1]['id'])
        with self.assertRaisesRegex(news.InputError, 'Duplicate item'):
            news.normalize_rows([rows[0], (4, rows[0][1])])

    def test_local_pdf_is_copied_with_portable_url(self):
        with tempfile.TemporaryDirectory() as temporary:
            folder = Path(temporary)
            source = folder / 'My seminar #1.pdf'
            content = b'%PDF-1.4\nlocal attachment fixture\n%%EOF'
            source.write_bytes(content)
            attachments = {}
            records = news.normalize_rows([(2, self.fixture_row(url=str(source)))], attachments=attachments)
            self.assertEqual(records[0]['format'], 'pdf')
            self.assertTrue(records[0]['url'].startswith('files/'))
            self.assertNotIn(str(source), records[0]['url'])
            destination = folder / 'deployed-site'
            news.export_dataset(records, destination, 'fixture.xlsx', attachments)
            self.assertEqual((destination / unquote(records[0]['url'])).read_bytes(), content)
            self.assertEqual(source.read_bytes(), content)
            via_uri = news.normalize_rows([(2, self.fixture_row(url=source.as_uri()))])
            self.assertEqual(via_uri[0]['url'], records[0]['url'])

    def test_relative_pdf_and_missing_file_validation(self):
        with tempfile.TemporaryDirectory() as temporary:
            website = Path(temporary)
            (website / 'files').mkdir()
            (website / 'files/My seminar.pdf').write_bytes(b'%PDF relative')
            attachments = {}
            records = news.normalize_rows([(2, self.fixture_row(url='files/My seminar.pdf'))],
                                          website_dir=website, attachments=attachments)
            self.assertEqual(records[0]['url'], 'files/My%20seminar.pdf')
            self.assertEqual(len(attachments), 1)
            for path in ['files/missing.pdf', '../outside.pdf', 'file://server/share.pdf', 'javascript:alert(1)']:
                with self.subTest(path=path), self.assertRaisesRegex(news.InputError, 'News row 2'):
                    news.normalize_rows([(2, self.fixture_row(url=path))], website_dir=website)

    def test_local_files_with_same_name_do_not_overwrite_each_other(self):
        with tempfile.TemporaryDirectory() as temporary:
            folder = Path(temporary)
            rows = []
            for i in (1, 2):
                source = folder / str(i) / 'program.pdf'
                source.parent.mkdir()
                source.write_bytes(f'%PDF different {i}'.encode())
                rows.append((i+1, self.fixture_row(url=str(source))))
            attachments = {}
            records = news.normalize_rows(rows, attachments=attachments)
            self.assertEqual(len(attachments), 2)
            self.assertNotEqual(records[0]['url'], records[1]['url'])

    def test_all_rows_visible_empty_rows_skipped_and_ids_stable(self):
        records = news.normalize_rows([(12, self.fixture_row()), (13, {h: ('', False) for h in news.HEADERS})])
        self.assertEqual(len(records), 1)
        self.assertEqual(records[0]['id'], news.normalize_rows([(99, self.fixture_row(titleEn='Revised title'))])[0]['id'])

    def test_validation_errors_have_row_numbers(self):
        for change in [dict(endDate='2098-12-31'), dict(url='javascript:alert(1)'),
                       dict(startDate='2026-02-30'), dict(titleEn='', titleJa=''), dict(startDate='')]:
            with self.subTest(change=change), self.assertRaisesRegex(news.InputError, 'News row 12'):
                news.normalize_rows([(12, self.fixture_row(**change))])
        with self.assertRaisesRegex(news.InputError, 'Duplicate item'):
            news.normalize_rows([(12, self.fixture_row()), (13, self.fixture_row())])
        cells = self.fixture_row()
        cells['titleEn'] = ('Cached title', True)
        with self.assertRaisesRegex(news.InputError, 'formula'):
            news.normalize_rows([(12, cells)])

    def test_date_order_and_excel_date_modes(self):
        records = news.normalize_rows([(12, self.fixture_row(startDate='2026-01-01')),
                                      (13, self.fixture_row(startDate='2027-01-01')),
                                      (14, self.fixture_row(startDate='2026-01-01', url='https://example.org/second'))])
        self.assertEqual([r['startDate'] for r in records], ['2027-01-01', '2026-01-01', '2026-01-01'])
        self.assertEqual(records[1]['url'], 'https://example.org/event.pdf')
        self.assertEqual(news.iso_date('0', 'date', True), '1904-01-01')
        self.assertEqual(news.iso_date('61', 'date'), '1900-03-01')
        with self.assertRaises(news.InputError):
            news.iso_date('60', 'date')

    def test_json_js_consistency_and_escaping(self):
        with tempfile.TemporaryDirectory() as temporary:
            records = news.normalize_rows([(12, self.fixture_row())])
            target = Path(temporary)
            news.export_dataset(records, target, 'fixture.xlsx')
            data = json.loads((target / 'data/news.json').read_text(encoding='utf-8'))
            js = (target / 'news-data.js').read_text(encoding='utf-8')
            snapshot = json.loads(js.split('window.arcNewsFallback = ', 1)[1].rstrip(';\n'))
            self.assertEqual(snapshot, data)
            self.assertNotIn('updatedAt', data)
            self.assertNotIn('<b>', js)
            self.assertEqual(data['news'][0]['summaryEn'], '<b>Text only</b>')

    def test_write_failure_rolls_back_first_output(self):
        with tempfile.TemporaryDirectory() as temporary:
            target = Path(temporary)
            news.export_dataset([], target, 'original.xlsx')
            previous = [(target / p).read_bytes() for p in ['data/news.json', 'news-data.js']]
            replace = news.os.replace
            calls = 0
            def fail_second(source, destination):
                nonlocal calls
                calls += 1
                if calls == 2:
                    raise OSError('simulated second output failure')
                return replace(source, destination)
            with patch.object(news.os, 'replace', side_effect=fail_second), self.assertRaises(OSError):
                news.export_dataset([], target, 'new.xlsx')
            self.assertEqual(previous, [(target / p).read_bytes() for p in ['data/news.json', 'news-data.js']])

    def test_added_excel_row_outside_table_reaches_json(self):
        with tempfile.TemporaryDirectory() as temporary:
            folder = Path(temporary)
            fixture = folder / 'fixture.xlsx'
            ns = '{' + news.NS['s'] + '}'
            with ZipFile(FIXTURE_WORKBOOK) as source, ZipFile(fixture, 'w') as destination:
                for entry in source.infolist():
                    content = source.read(entry.filename)
                    if entry.filename == 'xl/worksheets/sheet1.xml':
                        sheet = ET.fromstring(content)
                        row = ET.SubElement(sheet.find(ns + 'sheetData'), ns + 'row', r='12')
                        for i, header in enumerate(news.HEADERS):
                            cell = ET.SubElement(row, ns + 'c', r=f'{chr(65+i)}12', t='inlineStr')
                            ET.SubElement(ET.SubElement(cell, ns + 'is'), ns + 't').text = self.fixture_row()[header][0]
                        content = ET.tostring(sheet)
                    destination.writestr(entry, content)
            result = subprocess.run([sys.executable, str(news.ROOT / 'scripts/update_news.py'),
                                     '--workbook', str(fixture), '--output-dir', str(folder / 'site')],
                                    capture_output=True, text=True)
            self.assertEqual(result.returncode, 0, result.stderr)
            output = json.loads((folder / 'site/data/news.json').read_text(encoding='utf-8'))
            self.assertEqual(len(output['news']), 11)
            self.assertEqual(output['news'][0]['startDate'], '2099-01-01')


if __name__ == '__main__':
    unittest.main()
