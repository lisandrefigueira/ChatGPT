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
