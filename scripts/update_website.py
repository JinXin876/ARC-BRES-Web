"""One update entry point for every connected workbook section.

News is connected now. Register future Members/Research converters in UPDATES
so staff keep using UPDATE-WEBSITE.cmd rather than separate update commands.
"""
import sys
from update_news import main as update_news

UPDATES = [('News: homepage, activity panel and News page', update_news)]


def main():
    print('Updating all connected website sections...')
    for index, (label, update) in enumerate(UPDATES, 1):
        print(f'[{index}/{len(UPDATES)}] {label}')
        result = update()
        if result:
            print('Website update stopped. Fix the reported input and try again.')
            return result
    print('All connected website sections updated successfully.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
