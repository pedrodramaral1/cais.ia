"""Gera paginas/acervo.js: todos os arquivos das pastas do curso, por disciplina, para a aba Material.
Word e PowerPoint viram PDF em paginas/doc/, para abrir no navegador. Uso: python acervo.py [word|ppt|lista]
Só para este computador: paginas/ está no .gitignore e não pode ir para o site."""
import hashlib, json, os, re, subprocess, sys
from urllib.parse import quote, unquote

AQUI = os.path.dirname(os.path.abspath(__file__))
SAI = os.path.join(AQUI, 'paginas', 'doc')
RAIZ = unquote(re.search(r"raiz: 'file:///([^']+)'", open(os.path.join(AQUI, 'local.js'), encoding='utf8').read()).group(1))
FORA = {'2026-2 Oficina de Extensão II', '2026-2 Fundamentos de Pesquisa', '2025-2 Pesquisa em Comércio Exterior'}  # ele tirou em 28/12/2026; os arquivos continuam na pasta dele
WORD, PPT = ('.doc', '.docx', '.odt'), ('.ppt', '.pptx')
TIPO = {**dict.fromkeys(WORD, 'Word'), **dict.fromkeys(PPT, 'PowerPoint'), '.pdf': 'PDF', '.xlsx': 'Excel', '.csv': 'Planilha', '.html': 'Aplicativo', '.rar': 'Vídeo compactado', '.md': 'Texto', '.jpg': 'Imagem', '.png': 'Imagem'}
PS = r'''$ErrorActionPreference='Stop'
$l=[IO.File]::ReadAllText($env:LISTA)|ConvertFrom-Json
$a=New-Object -ComObject $env:PROG
if($env:PROG -like 'Word*'){$a.Visible=$false;$a.DisplayAlerts=0}
$a.AutomationSecurity=3
try{foreach($x in $l){try{
 if($env:PROG -like 'Word*'){$d=$a.Documents.Open($x[0],$false,$true,$false);$d.ExportAsFixedFormat($x[1],17);$d.Close(0)}
 else{$d=$a.Presentations.Open($x[0],-1,0,0);$d.SaveAs($x[1],32);$d.Close()}
}catch{Write-Output ("FALHOU "+$x[0]+" "+$_.Exception.Message)}}}
finally{if($env:PROG -like 'Word*'){$a.Quit([ref]0)}elseif($a.Presentations.Count -eq 0){$a.Quit()}}'''


def ordem(s):
    return [int(p) if p.isdigit() else p.lower() for p in re.split(r'(\d+)', s)]


def arquivos():
    for f in sorted(os.listdir(RAIZ)):
        if os.path.splitext(f)[1].lower() in TIPO:
            yield '', os.path.join(RAIZ, f)
    for m in sorted(os.listdir(RAIZ), reverse=True):
        if m in FORA:
            continue
        for a, _, fs in os.walk(os.path.join(RAIZ, m)):
            for f in fs:
                if os.path.splitext(f)[1].lower() in TIPO:  # o resto é pedaço de download interrompido
                    yield m, os.path.join(a, f)


def pdf(c):
    s = os.stat(c)
    return hashlib.sha1(f'{os.path.relpath(c, RAIZ)}|{s.st_size}|{int(s.st_mtime)}'.encode()).hexdigest()[:12] + '.pdf'


def converte(exts, prog):
    fila = [[os.path.normpath(c), os.path.join(SAI, pdf(c))] for _, c in arquivos() if c.lower().endswith(exts) and not os.path.exists(os.path.join(SAI, pdf(c)))]
    if not fila:
        return
    lista = os.path.join(SAI, prog + '.json')
    with open(lista, 'w', encoding='utf8') as f:
        json.dump(fila, f)
    subprocess.run(['powershell', '-NoProfile', '-Command', PS], env={**os.environ, 'LISTA': lista, 'PROG': prog})
    os.remove(lista)


def lista():
    d = {}
    for m, c in arquivos():
        ext = os.path.splitext(c)[1].lower()
        nome = os.path.splitext(os.path.basename(c))[0].removeprefix(m + ' - ')
        feito = ext in WORD + PPT and os.path.exists(os.path.join(SAI, pdf(c)))
        d.setdefault(m, []).append([nome, TIPO[ext], 'paginas/doc/' + pdf(c) if feito else 'file:///' + quote(c.replace('\\', '/'), safe='/:')])
    fora = 'file:///' + quote(RAIZ, safe='/:')
    r = [{'n': m or 'Geral', 'u': fora + (quote(m) + '/' if m else ''), 'a': sorted(l, key=lambda x: (x[0] != 'Resumo geral', ordem(x[0])))} for m, l in d.items()]
    r.sort(key=lambda x: x['n'] == 'Geral')  # o arquivo solto na raiz vai para o fim
    with open(os.path.join(AQUI, 'paginas', 'acervo.js'), 'w', encoding='utf8') as f:
        f.write('window.Acervo = ' + json.dumps(r, ensure_ascii=False) + ';\n')
    print(len(r), 'disciplinas,', sum(len(x['a']) for x in r), 'arquivos;', sum(1 for x in r for y in x['a'] if y[1] in ('Word', 'PowerPoint') and y[2].startswith('file')), 'sem PDF')


if __name__ == '__main__':
    os.makedirs(SAI, exist_ok=True)
    q = sys.argv[1] if len(sys.argv) > 1 else ''
    if q in ('', 'word'):
        converte(WORD, 'Word.Application')
    if q in ('', 'ppt'):
        converte(PPT, 'PowerPoint.Application')
    lista()
