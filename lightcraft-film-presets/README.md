# Presets de filme analógico para o Lightcraft

27 presets em XMP (formato Camera Raw / Lightroom), em `presets/`. O zip `Lightcraft_Film_Presets.zip` tem os mesmos arquivos.

| Look | Característica | Grão nativo |
|---|---|---|
| Kodak Portra 160 | pastel, contraste baixo, pele suave, verdes apagados | ISO 100 |
| Kodak Portra 400 | como o 160, com um pouco mais de calor e sombras levemente azuladas | ISO 400 |
| Kodak Gold 200 | amarelo quente, altas-luzes douradas, contraste médio | ISO 100 |
| Kodak Ektar 100 | saturado, contraste alto, vermelhos e azuis vivos | ISO 100 |
| Kodak Ultramax 400 | quente e contrastado, tom de filme de consumo | ISO 400 |
| Agfa Vista 200 | vermelhos fortes, sombras levemente esverdeadas | ISO 100 |
| Fuji Superia 400 | verdes e ciano nas sombras | ISO 400 |
| Kodak Tri-X 400 P&B | preto e branco contrastado, com mistura de canais | ISO 400 |

Cada look vem em 3 graus de grão (`Grao100`, `Grao300`, `Grao400`):

| Grão | Amount | Size | Roughness |
|---|---|---|---|
| ISO 100 | 16 | 20 | 45 |
| ISO 300 | 34 | 32 | 55 |
| ISO 400 | 48 | 42 | 62 |

A pasta `So_Grao/` tem presets só com grão, para aplicar sobre qualquer edição.

Para mudar um look ou o grão, edite `LOOKS` ou `GRAIN` em `generate_presets.py` e rode `python3 generate_presets.py`.

São emulações aproximadas, feitas à mão. Não são perfis calibrados com os filmes reais.

## Conjunto Vintage (`presets/Vintage/`, zip `Lightcraft_Vintage_Presets.zip`)

24 presets: 8 looks × grão 100, 300 e 400.

| Look | Característica |
|---|---|
| Kodachrome 64 | vermelhos ricos, azuis profundos, contraste alto |
| Polaroid SX-70 | desbotado, pretos levantados, sombras esverdeadas, luzes cremosas |
| Anos 70 | laranja e magenta quentes, desbotado |
| Cross Process | cores trocadas: verde-amarelado nas luzes, azul nas sombras |
| Instamatic 126 | quente, amarelado, vinheta forte |
| Lomo | saturado, contraste duro, vinheta muito forte |
| Sépia Antigo | preto e branco virado para o marrom, desbotado |
| Super 8 | teal e laranja suaves, baixa nitidez |

Para ver os looks numa foto sua: `python3 preview/render_preview.py FOTO.jpg preview/out vintage`.

## Conjunto Cine e P&B (`presets/Cine_e_PB/`, zip `Lightcraft_Cine_PB_Presets.zip`)

16 presets. Grão 100, 300 e 400 em cada look; o 800T e o HP5 Push também têm grão 800 (Amount 62, Size 52, Roughness 68).

| Look | Característica |
|---|---|
| CineStill 800T | sombras ciano-azuladas, luzes levemente avermelhadas, suave, grão 100/300/400/800 |
| CineStill 50D | limpo, cores naturais e contidas, pouco grão |
| Ilford HP5 Plus 400 | P&B clássico, contraste médio, grão visível |
| Ilford HP5 Push 1600 | P&B empurrado: contraste alto, pretos fechados, grão forte (300/400/800) |
| Ilford Delta 100 | P&B fino e nítido, grão discreto |

O halation (brilho avermelhado em volta das luzes) do 800T real não existe em presets XMP. Aqui só dá para sugerir o efeito pelas luzes avermelhadas e pela clareza negativa.

Para ver na sua foto: `python3 preview/render_preview.py FOTO.jpg preview/out cine`.

## Ferramenta: melhorar presets DNG de outros pacotes (`tools/tame_presets.py`)

Lê presets do Lightroom Mobile exportados como `.dng` e gera `.xmp` mais seguros: reduz exposição fixa, contém sliders nos extremos (-100/+100), limita HSL, funde curva mestra e curvas RGB duplicadas, limita pretos levantados e remove nitidez, redução de ruído, lente e correções locais.

```
python3 -I tools/tame_presets.py PASTA_DNG1 PASTA_DNG2 -- PASTA_SAIDA
python3 -I preview/compare_preview.py FOTO.jpg antes_depois.jpg ORIGINAL.dng:MELHORADO.xmp
```

Para ficar só com as variações mais diferentes entre si de uma pasta de XMP:

```
python3 -I tools/pick_distinct.py FOTO.jpg PASTA_XMP 4
```

## Conjunto Claro e Aéreo (`presets/Claro_e_Aereo/`, zip `Lightcraft_Claro_Aereo_Presets.zip`)

20 presets: 10 looks claros, cada um em versão **Limpo** (sem grão) e **Grão 100** (grão fino).

| Look | Característica |
|---|---|
| Pastel Aéreo | claro e suave, luzes pêssego, sombras lilás |
| Creme | branco quente de creme, dourado discreto |
| Sonho | macio e brilhante, tom rosa-lilás |
| Branco Limpo | brancos limpos e neutros, cores contidas |
| Verão Claro | claro e vivo, azuis e verdes frescos |
| Rosé | tons de pele rosados, romântico |
| Menta | verde-água fresco |
| Praia | azul-turquesa e areia quente |
| Luz Dourada Clara | hora dourada, mas clara |
| Neve | frio e luminoso, brancos azulados |

São presets que clareiam a foto (exposição e tons médios levantados), então em fotos já muito claras use o slider Amount abaixo de 100.

Para ver na sua foto: `python3 preview/render_preview.py FOTO.jpg preview/out claro`.

## Conjunto Mais Amados (`presets/Mais_Amados/`, zip `Lightcraft_Mais_Amados_Presets.zip`)

15 presets: 5 looks × grão 100, 300 e 400.

| Look | Característica |
|---|---|
| Fuji Pro 400H | pastel frio, verdes e azuis suaves, pele clara |
| Fuji Velvia 50 | saturado e profundo, contraste alto, ideal para paisagem |
| Kodak Ektachrome E100 | slide limpo, brancos neutros e azuis frios |
| Teal e Laranja | cinematográfico: sombras azul-esverdeadas, luzes e pele quentes |
| Fade Matte | pretos levantados, contraste baixo, cores contidas |

Para ver na sua foto: `python3 preview/render_preview.py FOTO.jpg preview/out amados`.
