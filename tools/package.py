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
    # Windows Extract All suggests the ZIP stem. Foundry requires that exact module id.
    out=rel/'lng-salon.zip' if kind=='Midnight-Salon' else rel/f'Ladies-and-Gentlemen-{kind}-v{version}.zip'
    with ZipFile(out,'w',ZIP_DEFLATED,compresslevel=7) as z:
        for f,n in pairs:
            if f.is_file():
                z.write(f,n)
    with ZipFile(out) as z:
        assert z.testzip() is None
        if kind=='Foundry':
            assert all(n in z.namelist() for n in ['system.json','rulebook.html','sheet.hbs','animation.mjs','frames.mjs','token-frames.mjs',*manifest['esmodules'],*manifest['styles']])
        if kind=='Midnight-Salon':
            assert json.loads(z.read('module.json'))['id']==out.stem
            assert all('/' not in n for n in z.namelist())
            assert all(n in z.namelist() for n in required)
    print(out.name,out.stat().st_size)
zipup('Foundry',((f,f.relative_to(folder)) for f in sorted(folder.rglob('*'))))
salon=base/'salon'
module=json.loads((salon/'module.json').read_text('utf-8'))
assert module['id']=='lng-salon' and module['download'].endswith('/lng-salon.zip')
required=[*module['esmodules'],*module['styles'],'table.mjs','effects.mjs','views.mjs','arts.mjs','preview.mjs','packs.mjs','routines.mjs','stage.mjs']
assert all((salon/name).is_file() for name in required)
zipup('Midnight-Salon',((f,f.relative_to(salon)) for f in sorted(salon.iterdir()) if f.suffix in {'.json','.mjs','.css','.md'}))
if '--source' in sys.argv:
    import subprocess
    names=subprocess.check_output(['git','ls-files','-z'],cwd=base).decode().split(chr(0))
    zipup('Source',((base/n,n) for n in names if n))

