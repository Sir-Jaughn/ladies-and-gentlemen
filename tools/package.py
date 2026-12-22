from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json,sys
base=Path(__file__).resolve().parents[1]
folder=base/'foundry-system'
rel=base/'releases'
rel.mkdir(exist_ok=True)
manifest=json.loads((folder/'system.json').read_text('utf-8'))
version=manifest['version']
def zipup(kind, pairs):
    out=rel/f'Ladies-and-Gentlemen-{kind}-v{version}.zip'
    with ZipFile(out,'w',ZIP_DEFLATED,compresslevel=7) as z:
        for f,n in pairs:
            if f.is_file():
                z.write(f,n)
    with ZipFile(out) as z:
        assert z.testzip() is None
        if kind=='Foundry':
            assert all(n in z.namelist() for n in ['system.json','rulebook.html','sheet.hbs',*manifest['esmodules'],*manifest['styles']])
    print(out.name,out.stat().st_size)
zipup('Foundry',((f,f.relative_to(folder)) for f in sorted(folder.rglob('*'))))
salon=base/'salon'
module=json.loads((salon/'module.json').read_text('utf-8'))
assert module['version']==version
assert all((salon/name).is_file() for name in [*module['esmodules'],*module['styles'],'table.mjs','effects.mjs','views.mjs'])
zipup('Midnight-Salon',((f,f.relative_to(salon)) for f in sorted(salon.iterdir()) if f.suffix in {'.json','.mjs','.css','.md'}))
if '--source' in sys.argv:
    import subprocess
    names=subprocess.check_output(['git','ls-files','-z'],cwd=base).decode().split(chr(0))
    zipup('Source',((base/n,n) for n in names if n))

