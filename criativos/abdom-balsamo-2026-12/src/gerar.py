"""Criativos estáticos do Abdom e do Balsamo Clinic (4:5 e 9:16) com as telas reais do sistema. Uso: python3 gerar.py"""
import subprocess, pathlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
A = pathlib.Path(__file__).parent
Image.open(A/'abdom-radar.png').convert('RGB').crop((330, 185, 945, 905)).save(A/'c-radar.png')
Image.open(A/'balsamo-hoje.png').convert('RGB').crop((328, 290, 1165, 612)).save(A/"c-hoje.png")
Image.open(A/'abdom-prazo.png').convert('RGB').crop((8, 210, 760, 930)).save(A/'c-prazo.png')
AB = dict(fundo='radial-gradient(900px 700px at 90% 0,#24467c 0,transparent 70%),#14284B', cor='#E3B04F', bt='#14284B', logo='abdom-logo-abdom.png')
BA = dict(fundo='radial-gradient(900px 700px at 90% 0,#17928a 0,transparent 70%),#0B4F4B', cor='#8FE3C8', bt='#0B4F4B', logo='balsamo-logo-balsamo.png')
P = {
 'abdom-1-prazo': (AB, 'Para escritórios de advocacia', 'O prazo contado, <b>dia por dia</b>', 'O sistema mostra cada dia que pulou e o motivo. A conferência final é sua.', 'c-prazo.png', 660, 'Conhecer o Abdom', ''),
 'abdom-2-intimacoes': (AB, 'Para escritórios de advocacia', 'As publicações da sua OAB <b>chegam sozinhas</b>', 'Busca em 89 tribunais, três vezes por dia, com os prazos do escritório numa tela só.', 'c-radar.png', 600, 'Conhecer o Abdom', ''),
 'balsamo-1-tv': (BA, 'Para clínicas médicas e odontológicas', 'A TV chama o paciente. <b>A recepção respira.</b>', 'Senha, guichê e consultório na televisão que a clínica já tem.', 'balsamo-tv.png', 900, 'Conhecer o Balsamo', 'tv'),
 'balsamo-2-recepcao': (BA, 'Para clínicas médicas e odontológicas', 'Quem chegou, quem está em consulta e <b>quem falta</b>', 'Agenda, recepção, prontuário e caixa no mesmo sistema.', 'c-hoje.png', 900, 'Conhecer o Balsamo', ''),
}
def html(p, alto):
    m, sob, tit, sub, tela, larg, bot, cls = p
    if alto: larg = min(920, int(larg*1.12))
    pad = '270px 76px 390px' if alto else '76px 76px 70px'
    return f'''<meta charset=utf-8><style>@font-face{{font-family:O;src:url(Outfit.ttf);font-weight:100 900}}*{{box-sizing:border-box;margin:0}}
body{{width:1080px;height:{1920 if alto else 1350}px;background:{m['fundo']};color:#fff;font-family:O;padding:{pad};display:flex;flex-direction:column;overflow:hidden}}
.s{{font-size:31px;font-weight:600;color:{m['cor']}}}h1{{font-size:{80 if alto else 74}px;line-height:1.06;font-weight:700;margin:18px 0 20px;letter-spacing:-1px;text-wrap:balance}}h1 b{{color:{m['cor']};font-weight:700}}
p{{font-size:35px;line-height:1.35;color:#dfe8f2;text-wrap:balance}}.t{{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:34px 0}}
.t img{{max-width:{larg}px;max-height:100%;border-radius:22px;box-shadow:0 30px 70px #0008}}.tv img{{border:16px solid #0b1416;border-radius:26px}}
.r{{display:flex;justify-content:space-between;align-items:center}}.r img{{height:58px}}.b{{background:{m['cor']};color:{m['bt']};font-weight:700;font-size:33px;padding:22px 36px;border-radius:16px}}</style>
<div class=s>{sob}</div><h1>{tit}</h1><p>{sub}</p><div class="t {cls}"><img src="{tela}"></div><div class=r><img src="{m['logo']}"><div class=b>{bot}</div></div>'''
def faz(a):
    n, alto = a; f = A/f'{n}-{"9x16" if alto else "4x5"}.html'; f.write_text(html(P[n], alto)); out = A.parent/(f.stem+'.png')
    subprocess.run(['google-chrome','--headless=new','--disable-gpu','--hide-scrollbars',f'--user-data-dir=/tmp/claude-1000/s/169599275596/scratchpad/cr-{f.stem}',f'--window-size=1080,{1920 if alto else 1350}','--virtual-time-budget=3000',f'--screenshot={out}',f.as_uri()],check=True,capture_output=True,timeout=50)
with ThreadPoolExecutor(3) as e: list(e.map(faz, [(n, a) for n in P for a in (0, 1)]))
fs=[A.parent/f'{n}-{x}.png' for x in ('4x5','9x16') for n in P]
W=Image.new('RGB',(2000,1500),(120,120,120))
for k,f in enumerate(fs):
    i=Image.open(f); print(f.name,i.size); i.thumbnail((480,840)); W.paste(i,(10+k%4*497,10 if k<4 else 630))
W.save('/tmp/claude-1000/s/169599275596/scratchpad/arte/folha2.png')
