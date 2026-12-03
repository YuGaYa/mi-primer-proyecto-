#!/usr/bin/env python3
"""Genera la entrega HTML autónoma y el ZIP sin dependencias externas."""
from pathlib import Path
from html.parser import HTMLParser
import re
import shutil
import zipfile
import base64

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'descargas'
OUT.mkdir(parents=True, exist_ok=True)
source = (ROOT / 'index.html').read_text(encoding='utf-8')

def inline_css(match):
    path = match.group(1)
    css = (ROOT / path).read_text(encoding='utf-8')
    assert not re.search(r'</style', css, re.I), path
    return f'<style data-source="{path}">\n{css}\n</style>'

def inline_js(match):
    path = match.group(1)
    script = (ROOT / path).read_text(encoding='utf-8')
    assert not re.search(r'</script', script, re.I), path
    return f'<script data-source="{path}">\n{script}\n</script>'

html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', inline_css, source)
html = re.sub(r'<script src="([^"]+)"></script>', inline_js, html)
html = html.replace('<!doctype html>', '<!doctype html>\n<!-- PORTVISION: versión HTML autónoma; datos simulados para fines académicos. -->', 1)

class Check(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts = self.styles = 0
    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == 'script':
            self.scripts += 1
            assert 'src' not in attr, attr
        if tag == 'link':
            assert attr.get('rel') != 'stylesheet', attr
        if tag == 'style':
            self.styles += 1

check = Check()
check.feed(html)
assert check.scripts == 10 and check.styles == 4
standalone = OUT / 'PORTVISION.html'
standalone.write_text(html, encoding='utf-8')

instructions = '''PORTVISION — Proyecto HTML

PARA ABRIR LA PLATAFORMA
Abre PORTVISION.html con Chrome o Edge. Es un archivo autónomo: contiene los
estilos, los datos simulados, los gráficos, las ilustraciones y la interacción.
No necesita instalar programas, usar un servidor ni conectarse a internet.

PARA EDITAR EL PROYECTO
Abre index.html y conserva las carpetas css, js, assets y data a su lado.
Puedes editar los archivos con Visual Studio Code u otro editor de texto.
Los archivos docs, presentacion y tests contienen la documentación y pruebas.
El informe final se encuentra en assets/documentos.

IMPORTANTE SOBRE LOS DATOS
La plataforma utiliza una simulación académica, sin conexión con un puerto real.
Los procedimientos se guardan en este navegador cuando permite almacenamiento
local. Si lo bloquea, se mantienen solo mientras la página permanezca abierta.
Los avances guardados en la página web no se transfieren a esta copia HTML.
Node.js solo se necesita para ejecutar las pruebas de desarrollo.
'''

archive = OUT / 'PORTVISION-proyecto-completo.zip'
with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED) as z:
    for name in ['index.html', 'README.md']:
        z.write(ROOT / name, 'PORTVISION/' + name)
    for folder in ['css', 'js', 'data', 'docs', 'presentacion', 'tests', 'scripts']:
        for file in sorted((ROOT / folder).rglob('*')):
            if file.is_file() and '__pycache__' not in file.parts:
                z.write(file, 'PORTVISION/' + file.relative_to(ROOT).as_posix())
    for file in sorted((ROOT / 'assets').rglob('*')):
        if file.is_file() and OUT not in file.parents:
            if file.name in ['PORTVISION-Informe-Final-18-paginas.pdf', 'PORTVISION-Informe-Revisado-18-paginas.pdf']:
                continue
            z.write(file, 'PORTVISION/' + file.relative_to(ROOT).as_posix())
    z.write(standalone, 'PORTVISION/PORTVISION.html')
    z.writestr('PORTVISION/LEEME-PRIMERO.txt', instructions)

with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    assert z.read('PORTVISION/PORTVISION.html') == standalone.read_bytes()
    assert 'PORTVISION/js/procedure-ui.js' in z.namelist()
    assert 'PORTVISION/assets/documentos/PORTVISION-Informe-Academico.pdf' in z.namelist()
    assert not any('/.git/' in p or '/.openai/' in p for p in z.namelist())

for path in [standalone, archive]:
    print(f'{path.name}: {path.stat().st_size:,} bytes')

downloads = '''<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Descargar PORTVISION</title><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(ellipse at top,#153c63,#061426 65%);color:#edf7ff;font:16px/1.6 system-ui,sans-serif;padding:24px}main{width:min(680px,100%);padding:36px;border:1px solid #2f668b;border-radius:20px;background:#0c243e}h1{font-size:32px;margin:0;color:#fff}h1 span{color:#00c6ee}h2{font-size:23px;line-height:1.3;margin:14px 0}p{color:#b9d1e5}.links{display:grid;gap:14px;margin:26px 0}a{display:block;padding:16px 20px;border-radius:10px;border:1px solid #39c8e5;background:linear-gradient(120deg,#0b79d8,#079bb6);color:#fff;text-decoration:none;font-weight:700}a.secondary{background:#143654;border-color:#477491}a:focus-visible{outline:3px solid #ffbd61;outline-offset:4px}small{display:block;font-size:14px;font-weight:400;color:#e0f2ff}.note{font-size:14px;border-top:1px solid #2f5575;padding-top:18px}a.back{background:none;border:0;font-size:14px;padding:0;margin-top:20px;color:#6edfff}
</style></head><body><main><h1>PORT<span>VISION</span></h1><h2>Descarga tu proyecto</h2><p>La versión HTML reúne toda la plataforma en un archivo. Descárgala y ábrela con Chrome o Edge, incluso sin internet.</p><div class="links"><a href="PORTVISION.html" download="PORTVISION.html">Descargar HTML<small>Plataforma en un solo archivo</small></a><a class="secondary" href="PORTVISION-proyecto-completo.zip" download="PORTVISION-proyecto-completo.zip">Descargar proyecto completo ZIP<small>Código editable, HTML autónomo, documentación e informe PDF</small></a></div><p class="note">Los avances se guardan en el navegador cuando este permite almacenamiento local. Los datos de la plataforma son simulados.</p><a class="back" href="../../">Volver a PORTVISION</a></main></body></html>'''
# La copia embebida permite descargar el HTML aunque el alojamiento redirija
# sus rutas .html. La descarga nace de un clic del usuario y no usa una API.
payload = base64.b64encode(standalone.read_bytes()).decode('ascii')
downloads = downloads.replace('<a href="PORTVISION.html"', '<a id="downloadHTML" href="PORTVISION.html"')
download_script = '''<script>
document.getElementById('downloadHTML').addEventListener('click',function(event){
 event.preventDefault();
 var decoded=atob('__PAYLOAD__');
 var bytes=Uint8Array.from(decoded,function(c){return c.charCodeAt(0)});
 var url=URL.createObjectURL(new Blob([bytes],{type:'text/html;charset=utf-8'}));
 var link=document.createElement('a');link.href=url;link.download='PORTVISION.html';
 document.body.appendChild(link);link.click();link.remove();
 setTimeout(function(){URL.revokeObjectURL(url)},10000);
});
</script>'''.replace('__PAYLOAD__', payload)
downloads = downloads.replace('</body>', download_script + '</body>')
(OUT / 'descargar.html').write_text(downloads, encoding='utf-8')

for file in OUT.iterdir():
    if file.is_file():
        destination = ROOT / 'dist' / file.relative_to(ROOT)
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(file, destination)
shutil.copy2(ROOT / 'js/procedure-ui.js', ROOT / 'dist/js/procedure-ui.js')
