# FEELS — *Every feeling has a soundtrack.*

O **FEELS** é uma plataforma (demonstrativa) de descoberta musical que conecta músicas, artistas e playlists aos sentimentos e momentos da vida do usuário. A pessoa responde a um check-in diário, conta o que está vivendo, escolhe uma "direção" musical e recebe uma trilha sonora personalizada, com foco em **descobrir** artistas e gêneros novos.

Projeto acadêmico da disciplina de **Desenvolvimento de Interfaces**, feito apenas com **HTML5, CSS3 e JavaScript puro** (sem frameworks e sem bibliotecas).

---

## Introdução

### O que é

O **FEELS** é uma plataforma web de descoberta musical guiada por sentimentos e momentos do dia. Em vez de começar pelo gênero ou pelo histórico do que a pessoa já ouviu, ele começa com uma pergunta simples: **como você está se sentindo agora?**

### O que faz / para que serve

- **Daily Check-in:** em 4 etapas curtas (questionário, relato, escolha de direção e trilha), o usuário conta como está e recebe uma trilha sonora com **8 músicas** escolhidas para aquele momento.
- **Explica cada recomendação:** cada música vem com o motivo da escolha ("Por que essa música?") e com explicações sobre **letra, melodia e atmosfera**, além de um botão para ouvir no YouTube.
- **Discover:** catálogo com busca por artista, música ou gênero, filtros rápidos, álbuns em destaque e lançamentos.
- **Para que serve:** ajudar quem abre um aplicativo de música e não sabe o que ouvir, e quem quer **sair da bolha** e conhecer artistas e gêneros novos que combinem com o que está sentindo.

### Valor e diferencial

- **Começa pelo sentimento, não pelo histórico:** a recomendação nasce do momento da pessoa, não do que ela já ouviu.
- **Recomendação transparente:** o usuário entende por que cada música foi escolhida.
- **Foco em descoberta:** a trilha mistura gêneros (no máximo 2 músicas do mesmo gênero) e artistas de vários países.
- **Acessível para todos:** segue a WCAG (nível AA), com modo claro/escuro, ajuste de fonte (`A-`, `A`, `A+`), navegação completa pelo teclado e contraste alto.
- **Leve e sem dependências:** feito com HTML, CSS e JavaScript puro, sem frameworks.

### Frase de impacto (slogan)

> ## *Every feeling has a soundtrack.*
> Todo sentimento tem uma trilha sonora. O FEELS ajuda você a encontrar a sua.

## Como executar

1. Baixe ou copie a pasta do projeto.
2. Abra o arquivo `index.html` em um navegador atualizado (Chrome, Edge, Firefox ou Safari).

Não é preciso instalar nada nem usar servidor.
> As fotos (Unsplash) e as fontes (Google Fonts) são carregadas da internet. Sem conexão, o site continua funcionando, mas usa fontes do sistema e mostra um fundo de cor no lugar das fotos.

---

## Estrutura de arquivos

```
FEELS/
├── index.html   → estrutura de todas as páginas (HTML semântico)
├── style.css    → visual, temas claro/escuro e responsividade
├── script.js    → catálogo de músicas, dados do site e todas as interações
└── README.md    → este arquivo
```

### Como as "páginas" funcionam

O site tem **um único arquivo HTML**. Cada página é uma `<section class="page">` com um `id`:

| Endereço       | Página               |
|----------------|----------------------|
| `#inicio`      | Home                 |
| `#checkin`     | Daily Check-in (questionário → relato → direção → trilha) |
| `#descobrir`   | Discover             |
| `#login`       | Login / Criar conta  |
| `#contato`     | Contato              |

Quando o endereço muda (ao clicar no menu, por exemplo), a função `showPage()` em `script.js` mostra a seção certa e esconde as outras usando o atributo `hidden`. Assim os links do menu e os botões "voltar/avançar" do navegador funcionam.

---

## Funcionalidades

### Home
Hero com o slogan, botão para o Daily Check-in, cards explicando como funciona, **carrossel** (anterior/próximo, pontinhos, pausar, setas do teclado e troca automática), **playlists em destaque** (abrem uma janela com as faixas), **artistas recomendados** (abrem o Discover já filtrado) e **lançamentos**.

#### Fotos dos artistas
Os artistas recomendados da Home e os cards de artista do Discover aparecem com **fotografias reais** do Wikimedia Commons, com licenças livres. Os dados ficam no objeto `ARTIST_PHOTOS` em `script.js`:

- `src`: endereço da foto
- `alt`: texto alternativo
- `position`: enquadramento do rosto no círculo, usado em `object-position`
- `credit`: autor e licença, que aparece ao passar o mouse sobre a foto

A foto fica por cima do círculo colorido com as iniciais e usa `object-fit: cover` para não distorcer. Se não carregar, o atributo `onerror="this.remove()"` apaga a imagem e as iniciais voltam a aparecer. Para alguns grupos foram usados retratos do vocalista ou líder (Bon Iver, Calle 13, Coldplay, The Killers, Green Day, Queen, My Bloody Valentine, Bob Marley & The Wailers, The Dave Brubeck Quartet e Marvin Gaye & Tammi Terrell), porque as fotos dos grupos inteiros ficavam pequenas demais no círculo. Marconi Union não tem foto livre no Commons e continua com as iniciais.

#### Capas dos álbuns e das músicas
Os lançamentos da Home, os álbuns e lançamentos do Discover e a lista de músicas do Discover usam a mesma busca de capas do Daily Check-in (API do iTunes Search, funções `searchItunes()`, `chooseBestResult()` / `chooseAlbumResult()` e `showRealCover()`). A capa só é pesquisada quando o card aparece na tela; até lá, ou se ela não for encontrada, o card mostra o gradiente com as iniciais.

### Daily Check-in
Quatro perguntas exibidas **uma por vez**, com **barra de progresso** e botões **Voltar / Próxima**. As opções são `radio buttons` estilizados como cards, então também funcionam pelo teclado.

Cada opção de resposta adiciona **tags** ao perfil (ex.: "Difícil" → `melancolico`, `intenso`). A energia (baixa, média, alta) também é guardada.

### Tell Your Story
Campo de texto livre com contador de caracteres e exemplos prontos. A função `analyzeStory()`:

1. Deixa o texto em minúsculas e sem acentos (`normalizeText`).
2. Procura as **palavras-chave** de cada tema do objeto `THEMES` (término, saudade, conquista, novo começo, dificuldade, felicidade, amor, ansiedade).
   - Palavras com 4 letras ou mais funcionam como começo de palavra: `termin` encontra "terminei", "término"...
   - Palavras curtas precisam ser exatas: `ex` não confunde com "exemplo".
   - Expressões como "sinto falta" são procuradas inteiras.
3. O tema com mais palavras encontradas vira o **tema principal**.

**Privacidade:** o relato **só é salvo** (no LocalStorage) se o usuário marcar a caixa de consentimento. Há também um botão para apagar o relato salvo.

### Choose Your Direction
Mostra os temas e palavras-chave encontrados e oferece **três direções** do tema principal. Exemplo para término: *Feel Everything*, *Moving Forward* e *Somewhere in Between*. Se nenhum tema for encontrado (ou o relato for pulado), aparecem direções baseadas no check-in.

### Your Soundtrack
A função `renderSoundtrack()` dá uma pontuação para cada música do catálogo:

- **+3** para cada tag igual às da direção escolhida;
- **+1** para cada tag igual às respostas do questionário;
- **−1** para cada nível de diferença de energia.

As 8 melhores são escolhidas, com **no máximo 2 do mesmo grupo de gênero**, para valorizar a descoberta. Cada card mostra nome, artista, capa ilustrativa, gênero e país, uma **explicação de por que foi recomendada** (gerada por `makeReason()`) e as características de **letra, melodia e atmosfera**.

**Catálogo real:** o array `CATALOG` tem 51 músicas reais de artistas existentes, de vários gêneros e países (MPB, samba, baião, bossa nova, sertanejo, rap, pop, rock, shoegaze, post-rock, eletrônica, soul, gospel, jazz, música clássica, folk, fado, reggae, afrobeats, amapiano, reggaeton e K-pop). As descrições de letra são resumos escritos para o FEELS (sem copiar trechos das letras) e as capas são ilustrações feitas com CSS.

**Capas reais (API do iTunes):** depois que a trilha aparece, a função `loadRealCover()` pesquisa cada música na [API pública do iTunes Search](https://performance-partners.apple.com/search-api) (sem chave e sem cadastro):

1. Pesquisa "nome da música + artista".
2. `chooseBestResult()` só aceita um resultado com o **mesmo título e o mesmo artista** e dá pontos extras para o artista exatamente igual e para a versão original (sem "live", "remix"...). Se nada bater, **nenhuma capa é usada**, para nunca mostrar uma imagem errada.
3. A imagem de 100×100 é trocada pela versão de **600×600** (boa resolução).
4. Enquanto carrega, a capa em gradiente pulsa levemente. Se a capa não for encontrada (ou se não houver internet), o card continua com o **gradiente do FEELS**.
5. A imagem recebe um texto alternativo como "Capa do álbum 21, de Adele", e o nome do álbum aparece embaixo da capa.

Detalhes:
- **Por que JSONP e não `fetch()`?** Ao abrir o `index.html` direto do computador (`file://`), o navegador bloqueia o `fetch()` para o iTunes (regra de segurança chamada CORS). A API aceita o parâmetro `callback`: o resultado vem dentro de uma chamada de função carregada por uma tag `<script>`. Assim funciona no computador e em um servidor.
- **Cache:** as capas encontradas ficam salvas no LocalStorage (`feels-covers`) para não repetir pesquisas.
- **Campos opcionais no catálogo:** `coverArtist` (quando o iTunes usa outro nome, como "Antônio Carlos Jobim" para Tom Jobim) e `findCover: false` (peças clássicas, que têm milhares de gravações e nenhuma capa "oficial").
- Algumas músicas não aparecem na pesquisa do iTunes (ex.: "Redbone", "Holocene" e "DÁKITI"). Nesses casos, fica a capa em gradiente.

**Botão "Ouvir música":** cada card tem um link que abre, em uma nova aba, uma **pesquisa no YouTube** com o nome da música e do artista. Não usamos API: a função `youtubeSearchLink()` apenas monta o endereço

```
https://www.youtube.com/results?search_query=NOME DA MÚSICA + ARTISTA
```

usando `encodeURIComponent()` para converter espaços e acentos. O link usa `target="_blank"` (nova aba) e `rel="noopener noreferrer"` (segurança).

### Discover
Busca em tempo real (nome, artista, gênero ou cidade, com ou sem acento), filtros por grupo de gênero, cards de artistas, álbuns em destaque, novos lançamentos e recomendações editoriais (abrem com `<details>`).

### Login (demonstrativo)
Abas "Entrar" e "Criar conta", validação de nome, e-mail e senha (mínimo de 6 caracteres) e botão para mostrar a senha. **Não há autenticação real:** guardamos só nome e e-mail no LocalStorage para simular a conta. **Nenhuma senha é armazenada.**

### Contato
Formulário com nome, e-mail, assunto e mensagem. Cada campo é validado, mostra a mensagem de erro logo abaixo e é marcado com `aria-invalid`. Nada é enviado de verdade.

---

## Acessibilidade

- **Modo claro/escuro** salvo no LocalStorage (`feels-theme`).
- **Tamanho da fonte** com os botões A−, A e A+ (de 87,5% a 137,5%), também salvo.
- **Navegação por teclado** em todos os elementos; **foco visível** com contorno rosa.
- Link **"Pular para o conteúdo"**.
- **HTML semântico** (`header`, `nav`, `main`, `section`, `article`, `footer`, `fieldset/legend`, `dialog`).
- **Labels** em todos os campos e mensagens de erro ligadas por `aria-describedby`.
- **Texto alternativo** em todas as fotos; capas ilustrativas com `role="img"` e `aria-label`.
- Regiões `aria-live` para o progresso do questionário, os resultados da busca e as mensagens.
- O foco vai para o título ao trocar de página ou de etapa.
- O carrossel pode ser pausado, para quando recebe foco ou o mouse e respeita `prefers-reduced-motion`.
- Cores escolhidas para manter bom contraste nos dois temas.

---

## Dados salvos no LocalStorage

| Chave            | Conteúdo                                   |
|------------------|--------------------------------------------|
| `feels-theme`    | `"dark"` ou `"light"`                      |
| `feels-font`     | posição do tamanho de fonte (0 a 4)        |
| `feels-story`    | relato (somente com consentimento)         |
| `feels-accounts` | contas fictícias: nome e e-mail            |
| `feels-user`     | conta "conectada" no momento               |
| `feels-covers`   | endereços das capas já encontradas no iTunes |

---

## Como fazer alterações simples

- **Adicionar uma música:** copie um objeto do array `CATALOG` em `script.js` e mude os campos (use uma música e um artista que existam de verdade, para a busca no YouTube funcionar). As tags possíveis estão em `TAG_LABELS`.
- **Adicionar uma palavra-chave:** inclua a palavra (sem acento) no `keywords` do tema em `THEMES`.
- **Mudar as cores do site:** altere as variáveis no início do `style.css` (`:root` para o tema escuro e `[data-theme="light"]` para o claro).
- **Mudar uma pergunta:** edite o array `QUESTIONS`.

---

## Créditos

- Fotos: [Unsplash](https://unsplash.com).
- Capas dos álbuns: API do iTunes Search (Apple). As capas pertencem aos artistas e gravadoras.
- Fotos dos artistas ([Wikimedia Commons](https://commons.wikimedia.org)):
  - Mariza: Secretaría de Cultura de la Ciudad de México, [CC BY 2.0](https://commons.wikimedia.org/wiki/File:Mariza,_Fado_singer_(November_2022)_(cropped).jpg)
  - Emicida: Bruno Figueiredo / Festival Sensacional, [CC BY-SA 2.0](https://commons.wikimedia.org/wiki/File:Emicida_Festival_Sensacional_2020.jpg)
  - Tyla: Janeirohy, [CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Tyla_at_2026_Montreux_Jazz_Festival_2_(cropped).jpg)
  - Justin Vernon (Bon Iver): Raph_PH, [CC BY 2.0](https://commons.wikimedia.org/wiki/File:Primavera19_-6_(48986116446)_(cropped).jpg)
  - Nina Simone: Gerrit de Bruin, [CC BY 4.0](https://commons.wikimedia.org/wiki/File:Nina_Simone_-1969.jpg)
  - Residente (Calle 13): Pedro J Pacheco, [CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Residente_-_Selvatic_Festival_Malaga_-_July_2025-08_(cropped).jpg)
  - Phoebe Bridgers: Raph_PH, [CC BY 2.0](https://commons.wikimedia.org/wiki/File:BoygeniusKingstonEarly240823_(29_of_45)_(53138924957)_Cropped.jpg)
  - Jorge Ben Jor: Foto Carlos, [domínio público](https://commons.wikimedia.org/wiki/File:Jorge_Ben,_1972.jpg)
  - Ana Vilela: Teca Lamboglia, [CC BY-SA 2.0](https://commons.wikimedia.org/wiki/File:Ana_Vilela_Teatro_Viradalata_2017_(33389874900)_(cropped).jpg)
  - Tom Jobim: Autor desconhecido (restauração: PerfectSoundWhatever), [domínio público](https://commons.wikimedia.org/wiki/File:Ant%C3%B4nio_Carlos_Jobim_(cropped).jpg)
  - Caetano Veloso: Fora do Eixo, [CC BY-SA 2.0](https://commons.wikimedia.org/wiki/File:Caetano_Veloso_entrevista_Haddad_%C2%B7_23-06-2022_%C2%B7_S%C3%A3o_Paulo_(SP)_(52433690124)_(cropped).jpg)
  - Legião Urbana: Cassio Sabacão, [CC BY 4.0](https://commons.wikimedia.org/wiki/File:Livreto_Legi%C3%A3o_Urbana_(cropped).jpg)
  - Chitãozinho & Xororó: Teca Lamboglia, [CC BY 2.0](https://commons.wikimedia.org/wiki/File:Chit%C3%A3ozinho_%26_Xoror%C3%B3_-_Tom_Brasil_(36014882534).jpg)
  - Vitor Kley: Teca Lamboglia, [CC BY-SA 2.0](https://commons.wikimedia.org/wiki/File:NAVE_-_Vitor_Kley_Espa%C3%A7o_das_Am%C3%A9ricas_(47510950942)_(cropped).jpg)
  - Zeca Pagodinho: Governo do Estado de São Paulo, [CC BY 2.0](https://commons.wikimedia.org/wiki/File:Abertura_do_Carnaval_2024_(53519886801)_(cropped).jpg)
  - Luiz Gonzaga: Mauro Coelho, [domínio público](https://commons.wikimedia.org/wiki/File:Luiz_Gonzaga_1988.png)
  - Adele: Marc E., [CC BY 2.0](https://commons.wikimedia.org/wiki/File:Adele_2016.jpg)
  - Olivia Rodrigo: Raph_PH, [CC BY 4.0](https://commons.wikimedia.org/wiki/File:Glasto2025-546_(cropped)_2.jpg)
  - Miley Cyrus: Raphael Pour-Hashemi, [CC BY 2.0](https://commons.wikimedia.org/wiki/File:Miley_Cyrus_Primavera19_-226_(48986293772)_(cropped).jpg)
  - Lizzo: MILLION DOLLAZ WORTH OF GAME, [CC BY 3.0](https://commons.wikimedia.org/wiki/File:Lizzo_September_2025.png)
  - Pharrell Williams: Ramsey Cardy / Sportsfile para Web Summit, [CC BY 2.0](https://commons.wikimedia.org/wiki/File:Pharrell_Williams_2024_(54133384149).jpg)
  - JVKE: The2Woodies, [CC BY 3.0](https://commons.wikimedia.org/wiki/File:JVKE_performing_in_2023.png)
  - BTS: The White House, [domínio público](https://commons.wikimedia.org/wiki/File:BTS_during_a_White_House_press_conference_May_31,_2022_(cropped).jpg)
  - The Beatles: Dezo Hoffmann / Capitol Records, [domínio público](https://commons.wikimedia.org/wiki/File:The_Beatles_1963_Dezo_Hoffman_Capitol_Records_press_photo_2.jpg)
  - Chris Martin (Coldplay): Raph_PH, [CC BY 2.0](https://commons.wikimedia.org/wiki/File:ChrisMartinManch030623_(cropped).jpg)
  - Brandon Flowers (The Killers): Sarah Junker, [CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Brandon_Flowers_by_Sarah_Junker.jpg)
  - MGMT: Mars3, [CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:MGMT_Osheaga_(cropped).jpg)
  - Beach House: Tristan Loper, [CC BY-SA 2.0](https://commons.wikimedia.org/wiki/File:Beach_House_at_House_of_Blues_San_Diego_on_July_1_2012.jpg)
  - Kevin Shields (My Bloody Valentine): Graham from London, UK, [CC BY-SA 2.0](https://commons.wikimedia.org/wiki/File:Kevin_Shields_(2008).jpg)
  - Billie Joe Armstrong (Green Day): Raph_PH, [CC BY 2.0](https://commons.wikimedia.org/wiki/File:GreenDayIOW230624_(307_of_367)_(cropped).jpg)
  - Freddie Mercury (Queen): Autor desconhecido, [domínio público](https://commons.wikimedia.org/wiki/File:Freddie_Mercury_at_Live_Aid_(1985).jpg)
  - Explosions in the Sky: Greg Neate, [CC BY 2.0](https://commons.wikimedia.org/wiki/File:Explosions_in_the_Sky.jpg)
  - Robyn: Lewis Chaplin, [CC BY-SA 3.0](https://commons.wikimedia.org/wiki/File:Robyn_face.jpg)
  - M83: Ben Stas / DigBoston, [CC BY 2.0](https://commons.wikimedia.org/wiki/File:M83_performing_in_Boston,_2016.jpg)
  - Daft Punk: Sony Music Entertainment (edição: W.carter), [CC BY 4.0](https://commons.wikimedia.org/wiki/File:Daft_Punk_in_2013_2-_centered.jpg)
  - deadmau5: GoatLordServant, [CC BY 4.0](https://commons.wikimedia.org/wiki/File:Deadmau5_Belknap_Park_2023_(cropped).jpg)
  - Donald Glover (Childish Gambino): Bill Ingalls, [domínio público](https://commons.wikimedia.org/wiki/File:Donald_Glover_TIFF_2015.jpg)
  - Frank Ocean: Andras Ladocsi, [CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Frank_Ocean_2022_Blonded.jpg)
  - Marvin Gaye (Marvin Gaye & Tammi Terrell): Autor desconhecido, [domínio público](https://commons.wikimedia.org/wiki/File:Marvin_Gaye_in_1973.jpg)
  - Andra Day: Bryan Berlin, [CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Andra_Day_Is_This_Thing_On-15_(cropped).jpg)
  - The Edwin Hawkins Singers: Rob Mieremet / Anefo, [CC0](https://commons.wikimedia.org/wiki/File:Grand_Gala_du_Disque_in_RAI_Amsterdam._Repetities._Edwin_Hawkins_Singers,_Bestanddeelnr_923-2984.jpg)
  - Erik Satie: Henri Manuel, [domínio público](https://commons.wikimedia.org/wiki/File:Ericsatie.jpg)
  - Claude Debussy: Atelier Nadar (restauração: Adam Cuerden), [domínio público](https://commons.wikimedia.org/wiki/File:Claude_Debussy_by_Atelier_Nadar.jpg)
  - Ludovico Einaudi: Meghdad Madadi, [CC BY 4.0](https://commons.wikimedia.org/wiki/File:Ludovico_Einaudi_in_Tehran_12_(cropped)2.jpg)
  - Dave Brubeck (The Dave Brubeck Quartet): Jack de Nijs / Anefo, [CC BY-SA 3.0](https://commons.wikimedia.org/wiki/File:Dave_Brubeck_(1964).jpg)
  - Tracy Chapman: Hans Hillewaert, [CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Tracy_Chapman_3.jpg)
  - Kendrick Lamar: Raph_PH, [CC BY 4.0](https://commons.wikimedia.org/wiki/File:KendrickSZASPurs230725-144_(cropped)_desaturated.jpg)
  - Bob Marley (Bob Marley & The Wailers): Autor não creditado, [domínio público](https://commons.wikimedia.org/wiki/File:Bob_Marley_circa_1976_(cropped).jpg)
  - Rema: Osaym, [CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Rema_Performing_live_in_Boston_(May_2025)_(cropped).jpg)
  - Bad Bunny: Toglenn, [CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Bad_Bunny_2019_by_Glenn_Francis_(cropped).jpg)
- Fontes: Instrument Serif e Manrope ([Google Fonts](https://fonts.google.com)).
- Músicas, artistas e álbuns são reais e pertencem aos seus respectivos autores. O FEELS não hospeda nenhuma música: o botão "Ouvir música" apenas abre uma pesquisa no YouTube.

© 2026 FEELS. Projeto acadêmico.
