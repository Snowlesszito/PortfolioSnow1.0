# Google Search Console — passo a passo

Faça isto **depois de publicar** a nova versão (o deploy roda ao dar push na `main`).

## 1. Adicionar a propriedade

1. Abra <https://search.google.com/search-console> com a sua conta Google.
2. **Adicionar propriedade** → escolha **Domínio** → digite `snowlesszito.com`.
3. O Google mostra um registro **TXT**. No Cloudflare: DNS → **Add record** → Tipo `TXT`, Nome `@`, Conteúdo = o texto do Google → Salvar.
   (Isso só adiciona um registro de verificação; não muda nada do site. Se preferir não mexer no DNS, use a opção **Prefixo de URL** `https://snowlesszito.com/` com o método "Tag HTML" e me passe a tag para eu colocar no site.)
4. Volte ao Search Console e clique em **Verificar**. Pode levar alguns minutos.

## 2. Enviar o sitemap

1. Menu **Sitemaps** → em "Adicionar um novo sitemap" digite `sitemap.xml` → **Enviar**.
2. O status deve ficar "Sucesso" com **6 URLs descobertas**.

Enviar o sitemap só avisa o Google; não garante indexação nem posição.

## 3. Pedir indexação das páginas principais (opcional, acelera)

Em **Inspeção de URL**, cole cada endereço e clique em **Solicitar indexação**:

- `https://snowlesszito.com/`
- `https://snowlesszito.com/thumbnails`
- `https://snowlesszito.com/keyarts`
- `https://snowlesszito.com/promocional`
- `https://snowlesszito.com/profiles`
- `https://snowlesszito.com/tos`

Antes de pedir, o resultado de "Testar URL publicado" deve mostrar **"A URL está disponível para o Google"**. Se aparecer "404", a publicação não está no ar.

## 4. O que acompanhar (a partir de ~1–2 semanas)

| Relatório | Onde | O que olhar |
|---|---|---|
| Páginas indexadas | Indexação → Páginas | As 6 URLs em "Indexadas". Motivos em "Não indexadas" (ex.: "Rastreada, mas não indexada"). |
| Impressões e cliques | Desempenho → Resultados da pesquisa | Tendência de impressões (quantas vezes apareceu) e cliques. |
| Posição média | mesmo relatório, ative "Posição média" | Por consulta e por página. |
| Consultas | aba **Consultas** | Quais buscas trazem o site. Ex.: aparecer em "minecraft thumbnail artist". |
| Problemas | Indexação, **Melhorias** (dados estruturados), **Experiência** | Erros novos aparecem aqui e chegam por e-mail. |

Dica: compare períodos (Desempenho → Data → Comparar) para ver a evolução mês a mês. Mudanças de posição levam semanas e não provam sozinhas a causa.

## 5. Bing (opcional, 2 minutos)

<https://www.bing.com/webmasters> → **Importar do Google Search Console**. Traz o site e o sitemap automaticamente.
