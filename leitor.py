"""Gera paginas/: as páginas dos documentos citados em trechos.js, para o leitor abrir na página e no trecho.
Uso: python leitor.py [pasta com PDFs já convertidos dos PowerPoints]. Precisa de PyMuPDF, Pillow, node e PowerPoint.
Só para este computador: paginas/ está no .gitignore e não pode ir para o site.
leitor-marcas.json guarda o retângulo de cada trecho, em fração da página: {"aula|documento|página": [[x0, y0, x1, y1]]}."""
import json, os, re, shutil, subprocess, sys, unicodedata, zipfile
from concurrent.futures import ProcessPoolExecutor
from urllib.parse import unquote
import pymupdf
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
SAI = os.path.join(AQUI, 'paginas')
CURTO, ANTES, DEPOIS = 60, 2, 6  # livro com mais de 60 páginas: só a citada e as vizinhas
NODE = '''global.window={};for(const f of ['materias-1','materias-2','materias-0','materias-3','materias-4','local','trechos'])require(process.argv[1]+'/'+f+'.js');
console.log(JSON.stringify(window.Materias.flatMap(m=>m.topicos).flatMap(t=>window.Fontes(t.id).filter(f=>f[6]).map(f=>[t.id,f[6],f[7],f[2]]))))'''


def citacoes():
    r = subprocess.run(['node', '-e', NODE, AQUI.replace('\\', '/')], capture_output=True, text=True, encoding='utf8', check=True)
    return [(a, k, p, unquote(u.split('#')[0])[8:]) for a, k, p, u in json.loads(r.stdout)]


def converter(arq, pdf):
    ps = ("$ErrorActionPreference='Stop';$a=New-Object -ComObject PowerPoint.Application;"
          "try{$d=$a.Presentations.Open($env:DE,-1,0,0);$d.SaveAs($env:PARA,32);$d.Close()}finally{if($a.Presentations.Count -eq 0){$a.Quit()}}")
    subprocess.run(['powershell', '-NoProfile', '-Command', ps], check=True, env={**os.environ, 'DE': os.path.normpath(arq), 'PARA': pdf})


def pagina(t):
    pdf, n, destino = t
    if os.path.exists(destino):
        return
    g = pymupdf.open(pdf)[n - 1]
    z = min(1500 / g.rect.width, 2400 / g.rect.height)
    m = g.get_pixmap(matrix=pymupdf.Matrix(z, z), alpha=False)
    Image.frombytes('RGB', (m.width, m.height), m.samples).save(destino, 'WEBP', quality=68, method=3)


def main():
    prontos = sys.argv[1] if len(sys.argv) > 1 else ''
    cit = [c for c in citacoes() if not c[3].lower().endswith('.xlsx')]
    marcas = json.load(open(os.path.join(AQUI, 'leitor-marcas.json'), encoding='utf8'))
    docs = {k: a for _, k, _, a in cit}
    pdfs = os.path.join(SAI, 'pdf')
    os.makedirs(pdfs, exist_ok=True)
    indice, fila = {}, []
    for k, arq in docs.items():
        pdf = arq
        if not arq.lower().endswith('.pdf'):
            pdf = os.path.join(pdfs, k + '.pdf')
            pronto = os.path.join(prontos, os.path.splitext(os.path.basename(arq))[0] + '.pdf')
            if not os.path.exists(pdf):
                shutil.copy(pronto, pdf) if prontos and os.path.exists(pronto) else converter(arq, pdf)
        with pymupdf.open(pdf) as d:
            total = d.page_count
        quais = range(1, total + 1) if total <= CURTO else sorted({n for _, q, p, _ in cit if q == k for n in range(max(1, p - ANTES), min(total, p + DEPOIS) + 1)})
        indice[k] = {'n': total, **({} if total <= CURTO else {'p': list(quais)})}
        os.makedirs(os.path.join(SAI, k), exist_ok=True)
        fila += [(pdf, n, os.path.join(SAI, k, f'{n}.webp')) for n in quais]
    with ProcessPoolExecutor(4) as ex:
        list(ex.map(pagina, fila, chunksize=8))
    # um arquivo por disciplina, com os documentos que as aulas citam
    pastas = {}
    os.makedirs(os.path.join(SAI, 'zip'), exist_ok=True)
    for _, k, _, arq in citacoes():
        nome = next(p for p in arq.split('/') if re.match(r'20\d\d-\d ', p))
        pastas.setdefault(nome, {})[k] = arq
    zips = {}
    for nome, d in pastas.items():
        z = unicodedata.normalize('NFKD', nome).encode('ascii', 'ignore').decode().lower().replace(' ', '-') + '.zip'
        cam = os.path.join(SAI, 'zip', z)
        with zipfile.ZipFile(cam, 'w', zipfile.ZIP_DEFLATED, compresslevel=1) as f:
            for arq in sorted(set(d.values())):
                f.write(arq, f'{nome}/{os.path.basename(arq)}')
        zips[nome] = {'z': 'paginas/zip/' + z, 'mb': max(1, round(os.path.getsize(cam) / 1e6)), 'k': sorted(d)}
    falta = [f'{a}|{k}|{p}' for a, k, p, _ in cit if f'{a}|{k}|{p}' not in marcas]
    with open(os.path.join(SAI, 'indice.js'), 'w', encoding='utf8') as f:
        f.write('window.Paginas = ' + json.dumps({'docs': indice, 'marcas': marcas, 'pastas': zips}, ensure_ascii=False) + ';\n')
    print(len(docs), 'documentos,', len(fila), 'páginas,', len(zips), 'disciplinas. Sem trecho marcado:', falta or 'nenhuma')


if __name__ == '__main__':
    main()
