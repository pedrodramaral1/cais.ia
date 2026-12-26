# Baixa a NCM vigente (Portal Único) e as tarifas (Gecex 272/2021, MDIC) e grava dados/ncm.js.
# Também o nome comercial e a unidade de cada código (MDIC) e o IPI (TIPI, Receita).
# Só biblioteca padrão. Se a fonte vier estranha, para e mantém o arquivo antigo.
import csv, datetime as dt, io, json, os, re, ssl, sys, urllib.request, zipfile
import xml.etree.ElementTree as E
sys.stdout.reconfigure(encoding='utf-8')
AQUI = os.path.dirname(os.path.abspath(__file__))
PAGINA = 'https://www.gov.br/mdic/pt-br/assuntos/camex/se-camex/strat/tarifas/vigentes'
NCM = 'https://portalunico.siscomex.gov.br/classif/api/publico/nomenclatura/download/json?perfil=PUBLICO'
TIPI = 'https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/legislacao/documentos-e-arquivos/tipi.xlsx'
MDIC = 'https://balanca.economia.gov.br/balanca/bd/tabelas/NCM.csv'
N = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
R = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id'

def baixa(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=90) as r: return r.read()

def planilhas(b):
    z = zipfile.ZipFile(io.BytesIO(b))
    ss = [''.join(t.text or '' for t in s.iter(N + 't')) for s in E.fromstring(z.read('xl/sharedStrings.xml')).findall(N + 'si')]
    rel = {r.get('Id'): r.get('Target').lstrip('/').replace('xl/', '') for r in E.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
    for s in E.fromstring(z.read('xl/workbook.xml')).iter(N + 'sheet'):
        linhas = []
        for r in E.fromstring(z.read('xl/' + rel[s.get(R)])).iter(N + 'row'):
            o = {}
            for c in r:
                v = c.find(N + 'v')
                if v is not None: o[re.sub(r'\d', '', c.get('r'))] = (ss[int(v.text)] if c.get('t') == 's' else v.text).strip()
            linhas.append(o)
        yield s.get('name'), linhas

def compara(d, taxa, nomes):
    # o que mudou desde o arquivo anterior, para entrar no histórico (novidades.js)
    if not os.path.exists(d): return
    v = json.loads(open(d, encoding='utf-8').read()[len('window.DadosNCM='):-1]); nome = dict(nomes)
    m = [(c, v['taxa'].get(c), t) for c, t in taxa.items() if v['taxa'].get(c) != t]; saiu = [c for c in v['taxa'] if c not in taxa]
    print(f"Desde {v['baixado']}: {len(m)} tarifas mudaram ou entraram, {len(saiu)} códigos saíram.")
    for c, a, t in m[:40]: print(f"  {c} {nome.get(c, '')[:60]}: {a[0] if a else 'não havia'} -> {t[0]}")

def num(v):
    m = re.match(r'^\s*(\d+(?:[.,]\d+)?)', v or ''); return round(float(m[1].replace(',', '.')), 4) if m else None
def data(v):
    v = (v or '').strip()
    if re.fullmatch(r'\d{5}(\.\d+)?', v): return (dt.date(1899, 12, 30) + dt.timedelta(int(float(v)))).isoformat()
    m = re.fullmatch(r'(\d\d)/(\d\d)/(\d{4})', v); return f'{m[3]}-{m[2]}-{m[1]}' if m else ''
COD = re.compile(r'^\d{4}\.\d\d\.\d\d$')
limpo = lambda v: '' if (v or '').strip() in ('-', '') else re.sub(r'\s+', ' ', v).strip()

d = os.path.join(AQUI, 'dados', 'ncm.js'); antes = json.loads(open(d, encoding='utf-8').read()[len('window.DadosNCM='):-1]) if os.path.exists(d) else None
print('Baixando a NCM do Portal Único...')
try: j = json.loads(baixa(NCM) or b'{}')
except Exception: j = {}
if 'Nomenclaturas' not in j:
    if not antes: sys.exit('O Portal Único está fora do ar. Nada foi alterado: tenta mais tarde.')
    print(f"  Fora do ar. Fica a lista de códigos de {antes['baixado']}, e o resto se atualiza.")
print('Procurando a planilha de tarifas do MDIC...'); html = baixa(PAGINA).decode('utf8', 'replace')
links = [l for l in re.findall(r'href="(https://www\.gov\.br/[^"]+\.xlsx)"', html) if 'gecex-272' in l.lower()]
if not links: sys.exit('A página do MDIC mudou e não achei a planilha. Nada foi alterado.')
arq = links[0]; m = re.search(r'(\d\d)-(\d\d)-(\d{4})', arq); feita = f'{m[3]}-{m[2]}-{m[1]}' if m else ''
print('Baixando', arq.rsplit('/', 1)[1]); taxa, exc = {}, []
for nome, linhas in planilhas(baixa(arq)):
    if nome.startswith('Anexo I '):
        for l in linhas:
            if COD.match(l.get('A', '')) and num(l.get('C')) is not None: taxa.setdefault(l['A'], [num(l['C']), num(l['C'])])
        continue
    cab = next((i for i, l in enumerate(linhas) if l.get('A') == 'NCM'), None)
    if cab is None: continue
    if 'Diferentes' in nome:
        for l in linhas[cab + 1:]:
            v = num(l.get('F'))
            if COD.match(l.get('A', '')) and v is not None: taxa[l['A']] = [v, num(l.get('C')) if num(l.get('C')) is not None else v]
        continue
    col = {}
    for k, v in linhas[cab].items():
        v = v.lower()
        for chave, pista in (('ex', 'ex'), ('al', 'alíquota'), ('d', 'descrição'), ('q', 'quota'), ('u', 'unidade'), ('i', 'início'), ('f', 'término'), ('ato', 'ato de incl')):
            if (v.startswith('nº') if chave == 'ex' else v.startswith(pista)) and chave not in col: col[chave] = k
    if 'al' not in col: continue
    for l in linhas[cab + 1:]:
        g = lambda k: limpo(l.get(col.get(k, '?'), ''))
        if COD.match(l.get('A', '')) and num(g('al')) is not None:
            exc.append([l['A'], num(g('al')), g('ex'), g('d')[:260], f"{g('q')} {g('u')}".strip(), data(g('i')), data(g('f')), g('ato'), nome.split(' - ')[-1]])
nomes = [[n['Codigo'], re.sub(r'^[\s\-–]+', '', re.sub(r'<[^>]+>', '', n['Descricao'])).strip()] for n in j['Nomenclaturas']] if j.get('Nomenclaturas') else antes['nomes']
print('Baixando o IPI de cada código, na Receita...'); ipi = {}
for _, linhas in planilhas(baixa(TIPI)):
    for l in linhas:
        c, v = l.get('A', '').strip(), l.get('D', '').strip()
        if COD.match(c) and not l.get('B', '').strip() and v: ipi[c.replace('.', '')] = 'NT' if v.upper() == 'NT' else num(v) if num(v) is None else round(num(v), 2)
print('Baixando nome e unidade de cada código, no MDIC...')
# o certificado deste site do governo não é reconhecido; aqui só se lê nome de produto, nada é enviado
ctx = ssl.create_default_context(); ctx.check_hostname = False; ctx.verify_mode = ssl.CERT_NONE
with urllib.request.urlopen(urllib.request.Request(MDIC, headers={'User-Agent': 'Mozilla/5.0'}), timeout=90, context=ctx) as q: tab = list(csv.DictReader(io.StringIO(q.read().decode('latin1')), delimiter=';'))
vivos = {n[0].replace('.', '') for n in nomes}; mdic = {x['CO_NCM']: [x['NO_NCM_POR'].strip(), int(x['CO_UNID'])] for x in tab if x['CO_NCM'] in vivos}
folhas = [n for n in nomes if COD.match(n[0])]; semtaxa = [n[0] for n in folhas if n[0] not in taxa]
if len(folhas) < 9000 or len(taxa) < 9000 or len(semtaxa) > 400 or not exc or len(ipi) < 9000 or len(mdic) < 9000: sys.exit(f'Dados estranhos ({len(folhas)} NCMs, {len(taxa)} tarifas, {len(semtaxa)} sem tarifa). Nada foi alterado.')
saida = {'nomenclatura': j['Data_Ultima_Atualizacao_NCM'] if j.get('Nomenclaturas') else antes['nomenclatura'], 'ato': j['Ato'] if j.get('Nomenclaturas') else antes['ato'], 'tarifas': feita, 'baixado': dt.date.today().isoformat(), 'arquivo': arq, 'nomes': nomes, 'taxa': taxa, 'exc': exc, 'ipi': ipi, 'mdic': mdic}
os.makedirs(os.path.join(AQUI, 'dados'), exist_ok=True)
compara(d, taxa, nomes)
with open(d + '.novo', 'w', encoding='utf-8') as f: f.write('window.DadosNCM=' + json.dumps(saida, ensure_ascii=False, separators=(',', ':')) + ';')
os.replace(d + '.novo', d)
print(f'Pronto: {len(folhas)} NCMs, {len(taxa)} tarifas de {feita}, {len(exc)} exceções, {len(semtaxa)} sem tarifa, {len(ipi)} com IPI, {len(mdic)} com nome comercial. {os.path.getsize(d) // 1024} KB')
