#!/usr/bin/env python3
"""Zip helper for the NOVA Glasiar APK release line.

Subcommands
-----------
repack
    Copy every entry from a prior release APK and swap in only the compiled
    entries requested by the caller. This keeps the native payload
    (resources.arsc, classes.dex, classes2.dex, res/, other assets)
    byte-identical while allowing AndroidManifest.xml and the bundled web
    assets to be replaced.

diff
    Compare two APKs entry-by-entry using uncompressed bytes and print a JSON
    report (added/removed/changed entries, duplicates, signature entries and
    hashes for tracked entries).

entry-hash
    Print size + SHA-256 for the requested entries of one APK as JSON.

The script only uses the Python standard library so it runs on the same
Windows/JDK toolchain documented in AGENTS.md section 6.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
import time
import zipfile
from pathlib import Path

SIGNATURE_SUFFIXES = ('.SF', '.RSA', '.DSA', '.EC')


def is_v1_signature_entry(name: str) -> bool:
    if not name.startswith('META-INF/'):
        return False
    upper = name.upper()
    return upper == 'META-INF/MANIFEST.MF' or upper.endswith(SIGNATURE_SUFFIXES)


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def entry_hash(data: bytes) -> dict:
    return {'size': len(data), 'sha256': sha256_bytes(data)}


def parse_replacements(values: list[str]) -> dict[str, bytes]:
    payload: dict[str, bytes] = {}
    for value in values:
        if '=' not in value:
            raise SystemExit(f'--replace expects ENTRY=PATH, got: {value}')
        name, raw_path = value.split('=', 1)
        if not name or not raw_path:
            raise SystemExit(f'--replace expects ENTRY=PATH, got: {value}')
        path = Path(raw_path)
        if not path.is_file():
            raise SystemExit(f'Replacement file not found for {name}: {raw_path}')
        payload[name] = path.read_bytes()
    return payload


def read_apk_entry(path: Path, name: str) -> bytes:
    with zipfile.ZipFile(path) as apk:
        try:
            return apk.read(name)
        except KeyError as exc:
            raise SystemExit(f'{path} has no {name} entry') from exc


def command_repack(args: argparse.Namespace) -> None:
    reference = Path(args.reference)
    rebuilt = Path(args.rebuilt)
    output = Path(args.output)
    for path, label in ((reference, 'reference APK'), (rebuilt, 'rebuilt APK')):
        if not path.is_file():
            raise SystemExit(f'{label} not found: {path}')

    payload = parse_replacements(args.replace)
    rebuilt_infos: dict[str, zipfile.ZipInfo] = {}
    from_rebuilt: list[str] = []
    with zipfile.ZipFile(reference) as ref_check, zipfile.ZipFile(rebuilt) as rb:
        ref_names = ref_check.namelist()
        rb_names = rb.namelist()
        if len(rb_names) != len(set(rb_names)):
            raise SystemExit('Rebuilt APK contains duplicate entry names; refusing to read.')
        rb_set = set(rb_names)
        ref_set = set(ref_names)
        for name in args.from_rebuilt:
            if name not in rb_set:
                raise SystemExit(f'Entry not found in rebuilt APK: {name}')
            payload[name] = rb.read(name)
            rebuilt_infos[name] = rb.getinfo(name)
            from_rebuilt.append(name)
        for prefix in args.replace_from_rebuilt:
            matched = [name for name in sorted(rb_set & ref_set) if name.startswith(prefix)]
            if not matched:
                raise SystemExit(f'No existing reference entries match --replace-from-rebuilt prefix: {prefix}')
            for name in matched:
                payload[name] = rb.read(name)
                rebuilt_infos[name] = rb.getinfo(name)
                if name not in from_rebuilt:
                    from_rebuilt.append(name)
        for prefix in args.new_from_rebuilt:
            for name in sorted(rb_set - ref_set):
                if not name.startswith(prefix):
                    continue
                if name in payload:
                    continue
                payload[name] = rb.read(name)
                rebuilt_infos[name] = rb.getinfo(name)
                from_rebuilt.append(name)
    if args.manifest_from_rebuilt:
        payload['AndroidManifest.xml'] = read_apk_entry(rebuilt, 'AndroidManifest.xml')

    with zipfile.ZipFile(reference) as ref:
        names = ref.namelist()
        if len(names) != len(set(names)):
            raise SystemExit('Reference APK contains duplicate entry names; refusing to repack.')
        existing = set(names)
        missing = sorted(set(payload) - existing - set(rebuilt_infos))
        if missing and not args.allow_add:
            raise SystemExit(
                'Replacement entries are missing from the reference APK '
                f'(pass --allow-add to append them): {", ".join(missing)}'
            )

        dropped: list[str] = []
        written: list[str] = []
        output.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(output, 'w') as out:
            for info in ref.infolist():
                if is_v1_signature_entry(info.filename):
                    dropped.append(info.filename)
                    continue
                data = payload.get(info.filename)
                if data is None:
                    data = ref.read(info.filename)
                # Reuse the reference ZipInfo so compression method, timestamp
                # and external attributes stay identical for untouched entries.
                out.writestr(info, data)
                written.append(info.filename)
            for name in sorted(set(payload) - existing):
                src = rebuilt_infos.get(name)
                if src is not None:
                    # Preserve the rebuilt APK's ZipInfo (compression, timestamp,
                    # attributes) for entries copied out of the apktool rebuild.
                    info = zipfile.ZipInfo(filename=src.filename, date_time=src.date_time)
                    info.compress_type = src.compress_type
                    info.external_attr = src.external_attr
                    info.internal_attr = src.internal_attr
                    info.create_system = src.create_system
                    info.comment = src.comment
                    info.extra = src.extra
                else:
                    info = zipfile.ZipInfo(name, date_time=time.localtime()[:6])
                    info.compress_type = zipfile.ZIP_DEFLATED
                    info.external_attr = 0o600 << 16
                out.writestr(info, payload[name])
                written.append(name)

    with zipfile.ZipFile(output) as out:
        bad = out.testzip()
        names = out.namelist()
        duplicates = len(names) - len(set(names))
        meta = [name for name in names if name.startswith('META-INF/')]
        dex = [name for name in names if name.endswith('.dex')]
        if bad is not None:
            raise SystemExit(f'Repacked APK failed zip integrity check at: {bad}')
        if duplicates:
            raise SystemExit(f'Repacked APK has {duplicates} duplicate entry names.')

    report = {
        'output': str(output),
        'bytes': output.stat().st_size,
        'sha256': sha256_bytes(output.read_bytes()),
        'entries': len(names),
        'replaced': sorted(payload),
        'fromRebuilt': sorted(from_rebuilt),
        'added': sorted(set(payload) - existing),
        'dropped': dropped,
        'meta': meta,
        'dex': dex,
        'duplicates': duplicates,
        'testzip': None,
    }
    print(json.dumps(report, ensure_ascii=False))


def command_entry_hash(args: argparse.Namespace) -> None:
    apk = Path(args.apk)
    if not apk.is_file():
        raise SystemExit(f'APK not found: {apk}')
    report = {'apk': str(apk), 'entries': {}}
    with zipfile.ZipFile(apk) as archive:
        names = set(archive.namelist())
        for name in args.entry:
            report['entries'][name] = entry_hash(archive.read(name)) if name in names else None
    print(json.dumps(report, ensure_ascii=False))


def command_diff(args: argparse.Namespace) -> None:
    reference = Path(args.reference)
    candidate = Path(args.candidate)
    for path, label in ((reference, 'reference APK'), (candidate, 'candidate APK')):
        if not path.is_file():
            raise SystemExit(f'{label} not found: {path}')

    tracked_names: list[str] = []
    for value in args.track:
        tracked_names.extend(part for part in value.split(',') if part)
    tracked_names = sorted(set(tracked_names))

    with zipfile.ZipFile(reference) as ref, zipfile.ZipFile(candidate) as cand:
        ref_names = ref.namelist()
        cand_names = cand.namelist()
        ref_set = set(ref_names)
        cand_set = set(cand_names)

        added = sorted(cand_set - ref_set)
        removed = sorted(ref_set - cand_set)
        changed: list[dict] = []
        tracked: dict[str, dict] = {}

        for name in cand_names:
            if name not in ref_set:
                continue
            ref_data = ref.read(name)
            cand_data = cand.read(name)
            if ref_data != cand_data:
                changed.append({
                    'name': name,
                    'referenceBytes': len(ref_data),
                    'candidateBytes': len(cand_data),
                    'referenceSha256': sha256_bytes(ref_data),
                    'candidateSha256': sha256_bytes(cand_data),
                })
            if name in tracked_names:
                tracked[name] = {
                    'reference': entry_hash(ref_data),
                    'candidate': entry_hash(cand_data),
                }

        for name in tracked_names:
            if name not in tracked:
                tracked[name] = {
                    'reference': entry_hash(ref.read(name)) if name in ref_set else None,
                    'candidate': entry_hash(cand.read(name)) if name in cand_set else None,
                }

        report = {
            'referenceEntries': len(ref_names),
            'candidateEntries': len(cand_names),
            'added': added,
            'removed': removed,
            'changed': changed,
            'duplicates': {
                'reference': len(ref_names) - len(ref_set),
                'candidate': len(cand_names) - len(cand_set),
            },
            'meta': sorted(name for name in cand_names if name.startswith('META-INF/')),
            'testzip': cand.testzip(),
            'tracked': tracked,
        }
    print(json.dumps(report, ensure_ascii=False))


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description='NOVA release APK zip helper')
    sub = parser.add_subparsers(dest='command', required=True)

    repack = sub.add_parser('repack', help='copy a reference APK and swap selected entries')
    repack.add_argument('--reference', required=True, help='prior release APK')
    repack.add_argument('--rebuilt', required=True, help='apktool rebuild output')
    repack.add_argument('--output', required=True, help='unsigned APK to write')
    repack.add_argument('--replace', action='append', default=[], metavar='ENTRY=PATH',
                        help='replace an entry with the bytes of PATH (repeatable)')
    repack.add_argument('--from-rebuilt', action='append', default=[], metavar='ENTRY',
                        help='copy an entry (bytes + ZipInfo) from the rebuilt APK (repeatable)')
    repack.add_argument('--replace-from-rebuilt', action='append', default=[], metavar='PREFIX',
                        help='replace existing reference entries starting with PREFIX with rebuilt copies (repeatable)')
    repack.add_argument('--new-from-rebuilt', action='append', default=[], metavar='PREFIX',
                        help='copy rebuilt entries starting with PREFIX that are absent from the reference (repeatable)')
    repack.add_argument('--manifest-from-rebuilt', action='store_true',
                        help='take AndroidManifest.xml from the apktool rebuild')
    repack.add_argument('--allow-add', action='store_true',
                        help='allow replacement entries that are not in the reference')
    repack.set_defaults(func=command_repack)

    diff = sub.add_parser('diff', help='compare two APKs entry-by-entry')
    diff.add_argument('--reference', required=True, help='prior release APK')
    diff.add_argument('--candidate', required=True, help='new APK')
    diff.add_argument('--track', action='append', default=[], metavar='ENTRY[,ENTRY]',
                      help='include hashes for these entries (repeatable)')
    diff.set_defaults(func=command_diff)

    entry_hash = sub.add_parser('entry-hash', help='print size + SHA-256 for APK entries')
    entry_hash.add_argument('--apk', required=True, help='APK to inspect')
    entry_hash.add_argument('--entry', action='append', default=[], metavar='ENTRY',
                            help='entry name to hash (repeatable)')
    entry_hash.set_defaults(func=command_entry_hash)

    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    args.func(args)
    return 0


if __name__ == '__main__':
    sys.exit(main())
