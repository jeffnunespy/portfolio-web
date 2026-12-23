"""Gera as maquetes navegáveis das rotas internas com o conteúdo real de content/.

Uso, na raiz do repositório: python3 docs/referencias-visuais/universo-rotas/gerar.py
"""
import glob, html, json, os

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(f"{AQUI}/../../..")
e = html.escape
perfil = json.load(open(f"{RAIZ}/content/profile.json"))
todos = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(f"{RAIZ}/content/projects/*.json")}
feitos = [(s, p) for s, p in sorted(todos.items()) if p["real"]]
futuros = [(s, p) for s, p in todos.items() if not p["real"]]
NAT = {"autoral": "Autoral", "profissional": "Profissional"}
NOVA = 'target="_blank" rel="noopener noreferrer"'


def lista(itens, classe=""):
    return f'<ul role="list" class="{classe}">' + "".join(f"<li>{e(i)}</li>" for i in itens) + "</ul>"


def fontes(p):
    s = ""
    if p.get("linkDemonstracao"):
        s += f'<a class="acao" href="{e(p["linkDemonstracao"])}" {NOVA}>Abrir demonstração</a>'
    if p["linkRepositorio"] == "privado":
        s += f'<a href="mailto:{perfil["contato"]["valor"]}">Solicitar acesso ao código</a>'
    else:
        s += f'<a href="{e(p["linkRepositorio"])}" {NOVA}>Ver código-fonte</a>'
    return f'<p class="acoes">{s}</p>'


def meta(p):
    return f'<p class="meta"><span>{p["status"]}</span><span>{p["categoria"]}</span><span>{NAT[p["natureza"]]}</span></p>'


def pagina(arquivo, titulo, corpo, atual="", classe=""):
    itens = [("Início", "http://localhost:3001/"), ("Projetos", "projetos.html"), ("Roadmap", "roadmap.html"), ("Sobre", "sobre.html"), ("Currículo", "curriculo.html")]
    nav = "".join(f'<li><a href="{h}"{" aria-current=page" if n == atual else ""}>{n}</a></li>' for n, h in itens)
    doc = f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{titulo} · maquete</title><link rel="stylesheet" href="maquete.css"></head><body class="{classe}">
<header class="topo"><a class="marca" href="http://localhost:3001/">Jefferson Nunes<i>.</i></a><nav aria-label="Principal"><ul role="list">{nav}</ul></nav></header>
<main>{corpo}</main>
<footer><h2>Vamos conversar.</h2><p>Para conversar sobre os projetos ou oportunidades, envie um e-mail ou fale pelo LinkedIn.</p>
<p class="acoes"><a class="acao" href="mailto:{perfil['contato']['valor']}">Enviar e-mail</a><a href="{perfil['linkLinkedin']}" {NOVA}>Falar pelo LinkedIn</a><a href="{perfil['linkGithub']}" {NOVA}>Ver GitHub</a></p>
<p class="nota">© 2026 Jefferson Nunes. Todos os direitos reservados. <a href="#">Privacidade</a></p></footer>
<script src="maquete.js"></script></body></html>"""
    open(f"{AQUI}/{arquivo}.html", "w").write(doc)


# Ficha: o planeta do painel continua aberto ao lado da leitura -----------------
for i, (slug, p) in enumerate(feitos):
    prox_slug, prox = feitos[(i + 1) % len(feitos)]
    vistas = "".join(f'<img src="img/{slug}-{v}.webp" alt="" data-vista="{v}"{" class=ativa" if v == "nucleo" else ""}>' for v in ("nucleo", "manto", "crosta"))
    indice = "".join(f'<li><a href="#{h}">{n}<small>{c}</small></a></li>' for n, h, c in [("Contexto", "contexto", "núcleo"), ("Decisões", "decisoes", "manto"), ("Entrega", "entrega", "crosta"), ("Limitações", "limitacoes", "atmosfera")])
    decisoes = "".join(f'<li><h3>{e(d["titulo"])}</h3><p>{e(d["descricao"])}</p></li>' for d in p["decisoesRelevantes"])
    pagina(slug, p["titulo"], f"""<article class="ficha">
<div class="astro" aria-hidden="true">{vistas}</div>
<div class="leitura">
<header><h1>{e(p['titulo'])}</h1>{meta(p)}<p class="lead">{e(p['resumo'])}</p>{fontes(p)}
<nav class="camadas" aria-label="Nesta ficha"><ul role="list">{indice}</ul></nav></header>
<section data-camada="nucleo" id="contexto"><h2>Contexto</h2><p class="problema">{e(p['problemaTratado'])}</p><p>{e(p['contexto'])}</p>
<h3>Objetivo</h3><p>{e(p['objetivo'])}</p><h3>Minha responsabilidade</h3><p>{e(p['responsabilidadeProprietario'])}</p></section>
<section data-camada="manto" id="decisoes"><h2>Decisões relevantes</h2><ol role="list" class="decisoes">{decisoes}</ol></section>
<section data-camada="crosta" id="entrega"><h2>Funcionalidades principais</h2>{lista(p['funcionalidadesPrincipais'], 'linhas')}<h3>Stack</h3>{lista(p['stack'], 'corrida')}</section>
<section data-camada="crosta" id="limitacoes"><h2>Limitações conhecidas</h2>{lista(p['limitacoesConhecidas'], 'linhas')}<h3>Próximos passos</h3>{lista(p['proximosPassos'], 'linhas')}</section>
</div></article>
<a class="proximo" href="{prox_slug}.html"><span>Próximo projeto</span><strong>{e(prox['titulo'])}</strong><img src="img/{prox_slug}-crosta.webp" alt=""></a>""", "Projetos", "p-ficha")

# Projetos: planetas fechados, cada um dono da própria tela ----------------------
linhas = "".join(f"""<li class="planeta"><a class="astro" href="{s}.html" tabindex="-1" aria-hidden="true"><img src="img/{s}-crosta.webp" alt=""></a>
<div><h2><a href="{s}.html">{e(p['titulo'])}</a></h2>{meta(p)}<p class="lead">{e(p['resumo'])}</p><p>{e(p['problemaTratado'])}</p>
{lista(p['tecnologias'], 'corrida')}<p class="acoes"><a class="acao" href="{s}.html">Ver detalhes de {e(p['titulo'])}</a></p></div></li>""" for s, p in feitos)
nebulosas = "".join(f'<li><img src="img/{s}.webp" alt=""><span>{e(p["titulo"])}</span></li>' for s, p in futuros)
pagina("projetos", "Projetos", f"""<header class="cabeca"><h1>Projetos</h1><p class="lead">Decisões, responsabilidades e aprendizados apresentados com contexto e limitações. Esta rota lista apenas software implementado.</p></header>
<ul role="list" class="planetas">{linhas}</ul>
<section class="berco"><h2>Ainda em formação</h2><p>Há {len(futuros)} projetos registrados como escopo planejado. <a href="roadmap.html">Consultar o roadmap</a></p><ul role="list">{nebulosas}</ul></section>""", "Projetos", "p-projetos")

# Roadmap: nebulosas, matéria que ainda não virou planeta -------------------------
entradas = "".join(f"""<li class="nebulosa"><img src="img/{s}.webp" alt=""><div><h2>{e(p['titulo'])}</h2>
<p class="lead">{e(p['problemaTratado'])}</p><p>{e(p['objetivo'])}</p><h3>Stack prevista</h3>{lista(p['stack'], 'corrida')}</div></li>""" for s, p in futuros)
pagina("roadmap", "Roadmap", f"""<header class="cabeca"><h1>Roadmap</h1><p class="lead">Estas entradas descrevem escopos planejados. O currículo reúne competências sustentadas pelas fichas de projetos implementados.</p></header>
<ol role="list" class="nebulosas">{entradas}</ol><p class="saida">Para o que já está implementado e verificável, <a href="projetos.html">consulte as fichas de projeto</a></p>""", "Roadmap", "p-roadmap")

# Sobre e currículo: leitura à luz da estrela -------------------------------------
pagina("sobre", "Sobre", f"""<img class="estrela" src="img/estrela.webp" alt=""><article class="corrido"><header class="cabeca"><h1>Sobre</h1><p class="meta"><span>{e(perfil['tituloPosicionamento'])}</span></p></header>
<section><h2 class="so-leitor">Apresentação</h2><p class="grande">{e(perfil['descricaoPosicionamento'])}</p></section>
<section><h2>Como organizo meu trabalho</h2><p>{e(perfil['biografiaSobre'])}</p></section>
<p class="acoes"><a class="acao" href="projetos.html">Conhecer os projetos</a><a href="curriculo.html">Consultar currículo</a></p></article>""", "Sobre", "p-sobre")


def orbita(itens):
    return '<ol role="list" class="orbita">' + "".join(f'<li><p class="quando">{e(i["periodo"])}</p><div><h3>{e(i["titulo"])}</h3><p>{e(i["descricao"])}</p></div></li>' for i in itens) + "</ol>"


proj = "".join(f'<li><h3><a href="{s}.html">{e(p["titulo"])}</a></h3><p>{e(p["resumo"])}</p></li>' for s, p in feitos)
comp = "".join(f'<div><h3>{e(a["area"])}</h3>{lista(a["competencias"])}</div>' for a in perfil["competenciasPorArea"])
pagina("curriculo", "Currículo", f"""<img class="estrela" src="img/estrela.webp" alt=""><article class="curriculo"><header class="cabeca"><h1>{e(perfil['nome'])}</h1><p class="meta"><span>{e(perfil['tituloPosicionamento'])}</span></p>
<p class="acoes"><a class="botao" href="#">Baixar currículo em PDF</a></p></header>
<section><h2>Perfil profissional</h2><div><p class="problema">{e(perfil['descricaoPosicionamento'])}</p><p>{e(perfil['biografiaSobre'])}</p></div></section>
<section><h2>Projetos</h2><ul role="list" class="decisoes">{proj}</ul></section>
<section><h2>Formação</h2>{orbita(perfil['formacao'])}</section>
<section><h2>Trajetória técnica</h2>{orbita(perfil['trajetoria'])}</section>
<section><h2>Competências técnicas</h2><div class="areas">{comp}</div></section></article>""", "Currículo", "p-curriculo")

# 404: a sonda sozinha, fora do mapa ----------------------------------------------
pagina("404", "Página não encontrada", """<section class="perdida"><img src="img/sonda.webp" alt=""><div><h1>Página não encontrada</h1><p class="lead">A página que você procura não existe ou foi removida.</p>
<p class="acoes"><a class="botao" href="http://localhost:3001/">Voltar para a página inicial</a><a href="projetos.html">Ver todos os projetos</a></p></div></section>""", "", "p-404")
