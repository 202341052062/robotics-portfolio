"""Check catalog links without executing code from the linked projects.

Use --projects PATH for an offline check against the extracted source bundle.
With --github only the file lists of the referenced public archives are read.
"""
import argparse
from collections import defaultdict
from io import BytesIO
from pathlib import Path
import re
import time
from urllib.parse import unquote, urlsplit
from urllib.request import urlopen
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
OWNER = '202341052062'
LINK = re.compile(r'(?:\]\(|(?:src|href)=")([^")\n]+)')


def public_files(name):
    if not re.fullmatch(r'[a-z0-9][a-z0-9-]*', name):
        raise ValueError('invalid project name')
    url = f'https://codeload.github.com/{OWNER}/{name}/zip/refs/heads/main'
    for attempt in range(3):
        try:
            with urlopen(url, timeout=25) as response:
                raw = response.read(32 * 1024 * 1024 + 1)
            break
        except OSError:
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)
    if len(raw) > 32 * 1024 * 1024:
        raise ValueError(f'{name}: use --projects for large source bundles')
    with ZipFile(BytesIO(raw)) as z:
        return {item.split('/', 1)[1] for item in z.namelist() if not item.endswith('/')}


def targets():
    by_repo = defaultdict(set)
    count = 0
    for doc in sorted(ROOT.rglob('*.md')):
        if '.git' in doc.parts:
            continue
        for url in LINK.findall(doc.read_text(encoding='utf-8')):
            parts = urlsplit(url)
            if not parts.scheme:
                if not parts.path:
                    continue
                p = (doc.parent / unquote(parts.path)).resolve()
                if not p.is_relative_to(ROOT) or not p.is_file():
                    raise ValueError(f'{doc.name}: missing local file {url}')
                count += 1
            elif parts.netloc == 'github.com' and parts.path.startswith('/' + OWNER + '/'):
                name, _, tail = parts.path.split('/', 2)[2].partition('/')
                if name == 'robotics-portfolio':
                    continue
                files = by_repo[name]
                files.add('README.md')
                if tail.startswith('blob/main/'):
                    files.add(unquote(tail.removeprefix('blob/main/')))
                elif tail.startswith('actions/workflows/'):
                    files.add('.github/' + tail.removeprefix('actions/'))
                elif tail:
                    raise ValueError(f'unhandled repository link {url}')
    print(f'{count} local links, {len(by_repo)} project repositories')
    return by_repo


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    source = cli.add_mutually_exclusive_group()
    source.add_argument('--projects', type=Path)
    source.add_argument('--github', action='store_true')
    args = cli.parse_args()
    for name, files in targets().items():
        if args.projects:
            folder = args.projects / name
            actual = {p.relative_to(folder).as_posix() for p in folder.rglob('*')
                      if p.is_file() and '.git' not in p.parts}
        elif args.github:
            actual = public_files(name)
        else:
            continue
        if files - actual:
            raise ValueError(f'{name}: missing {sorted(files - actual)}')
        print(name, len(files), 'linked files checked')


if __name__ == '__main__':
    main()
