/* =========================================================
   FEELS | script.js
   JavaScript puro, sem bibliotecas.

   Organização do arquivo:
   1.  Funções auxiliares
   2.  Dados do site (catálogo, playlists, perguntas...)
   3.  Navegação entre páginas
   4.  Menu mobile
   5.  Tema claro/escuro
   6.  Tamanho da fonte
   7.  Carrossel
   8.  Home (playlists, artistas, lançamentos)
   9.  Modal de playlist
   10. Daily Check-in (questionário)
   11. Tell Your Story (análise do relato)
   12. Choose Your Direction
   13. Your Soundtrack
   14. Discover (busca e filtros)
   15. Login demonstrativo
   16. Contato
   17. Inicialização
   ========================================================= */


/* ---------- 1. FUNÇÕES AUXILIARES ---------- */

// Atalho para pegar um elemento pelo id
function $(id) {
  return document.getElementById(id);
}

// LocalStorage pode falhar (ex.: navegação privada). Estas funções evitam erros.
function storageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch (erro) {
    return null;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (erro) {
    // Sem LocalStorage: o site continua funcionando, só não lembra a preferência
  }
}

function storageRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch (erro) {
    // nada a fazer
  }
}

// Evita que textos sejam interpretados como HTML ao usar innerHTML
function escapeHTML(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Deixa o texto em minúsculas e sem acentos ("Término" -> "termino")
function normalizeText(text) {
  return text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

// Monta o endereço de uma foto do Unsplash no tamanho desejado
function photo(id, width) {
  return "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=" + width + "&q=70";
}

// Pega as iniciais de um título ("Neon Rebirth" -> "NR")
function initials(text) {
  const words = text.split(" ");
  let result = words[0][0];
  if (words.length > 1) {
    result += words[1][0];
  }
  return result.toUpperCase();
}

// Junta uma lista em texto: ["a", "b", "c"] -> "a, b e c"
function joinList(list) {
  if (list.length <= 1) return list.join("");
  return list.slice(0, -1).join(", ") + " e " + list[list.length - 1];
}

// Monta o link de busca da música no YouTube (sem API: é só um endereço de pesquisa)
// encodeURIComponent transforma espaços e acentos em um formato válido para URL
function youtubeSearchLink(song) {
  return "https://www.youtube.com/results?search_query=" + encodeURIComponent(song.title + " " + song.artist);
}

// HTML de uma capa ilustrativa (gradiente + iniciais)
function coverHTML(item, label) {
  return '<div class="cover" style="background: linear-gradient(135deg, ' + item.colors[0] + ', ' + item.colors[1] + ')" role="img" aria-label="' + escapeHTML(label) + '">' +
    '<span aria-hidden="true">' + escapeHTML(initials(item.title)) + "</span></div>";
}


/* ---------- 2. DADOS DO SITE ---------- */

// Nome de cada característica musical (usado nas etiquetas e nas explicações)
const TAG_LABELS = {
  melancolico: "melancólica",
  nostalgico: "nostálgica",
  esperancoso: "esperançosa",
  empoderador: "empoderadora",
  euforico: "eufórica",
  calmo: "calma",
  romantico: "romântica",
  intenso: "intensa",
  leve: "leve",
  acolhedor: "acolhedora",
  foco: "boa para focar",
  energetico: "energética",
  instrumental: "instrumental",
  experimental: "experimental"
};

/*
  CATÁLOGO
  Músicas e artistas reais, de vários países e gêneros.
  As descrições foram escritas para o FEELS (resumos, sem trechos de letra).
  Na seção Your Soundtrack e na lista de músicas do Discover, as capas reais são buscadas na API do iTunes.
  Campos:
  - tags: características usadas para recomendar
  - energy: 1 (baixa), 2 (média) ou 3 (alta)
  - family: grupo de gênero usado nos filtros do Discover
  - colors: cores da capa ilustrativa (usada enquanto a capa real carrega ou se ela não for encontrada)
  - coverArtist (opcional): nome do artista como aparece no iTunes, quando é diferente
  - coverAlbum (opcional): álbum original da música, como aparece no iTunes. Evita que a capa
    venha de uma coletânea, de um disco ao vivo ou de um remix.
  - coverCountry (opcional): loja do iTunes onde o álbum original existe (padrão: "US")
  - findCover: false (opcional): não busca capa. Usado em peças clássicas, que têm
    milhares de gravações diferentes e nenhuma capa "oficial".
*/
const CATALOG = [
  // ----- Música brasileira -----
  { title: "Trem-Bala", artist: "Ana Vilela", coverAlbum: "Ana Vilela", origin: "Brasil", genre: "MPB / Pop", family: "Brasileira", tags: ["esperancoso", "acolhedor", "nostalgico"], energy: 1,
    lyrics: "Lembra que a vida passa rápido e convida a valorizar as pessoas e os pequenos momentos.", melody: "Violão simples e voz suave, quase uma conversa.", mood: "Reflexiva e afetuosa, como um abraço.", colors: ["#2dd4bf", "#2563eb"] },
  { title: "Garota de Ipanema", artist: "Tom Jobim", coverArtist: "Antônio Carlos Jobim", origin: "Brasil", genre: "Bossa Nova", family: "Brasileira", tags: ["romantico", "calmo", "leve"], energy: 1,
    lyrics: "Admira uma moça que passa a caminho do mar e a beleza que ela deixa pelo caminho.", melody: "Violão bossa nova, harmonia sofisticada e ritmo balançado.", mood: "Fim de tarde ensolarado na praia.", colors: ["#06b6d4", "#1e3a8a"] },
  { title: "Sozinho", artist: "Caetano Veloso", origin: "Brasil", genre: "MPB", family: "Brasileira", tags: ["melancolico", "romantico", "intenso"], energy: 1,
    lyrics: "Fala da sensação de estar sozinho mesmo ao lado de quem se ama, quando o carinho parece ter sumido.", melody: "Voz e violão em uma gravação ao vivo, íntima e delicada.", mood: "Noite silenciosa, coração apertado.", colors: ["#6d28d9", "#0f172a"] },
  { title: "Mas Que Nada", artist: "Jorge Ben Jor", coverAlbum: "Samba Esquema Novo", origin: "Brasil", genre: "Samba-Rock", family: "Brasileira", tags: ["euforico", "energetico", "leve"], energy: 3,
    lyrics: "Um convite para abrir espaço, entrar no ritmo e cair no samba.", melody: "Violão suingado, percussão marcante e refrão contagiante.", mood: "Roda de samba animada.", colors: ["#ef4444", "#f59e0b"] },
  { title: "Tempo Perdido", artist: "Legião Urbana", coverAlbum: "Dois", origin: "Brasil", genre: "Rock Brasileiro", family: "Brasileira", tags: ["nostalgico", "intenso", "esperancoso"], energy: 2,
    lyrics: "Reflete sobre a passagem do tempo, a juventude e a vontade de viver o presente.", melody: "Guitarras do rock dos anos 80 e um refrão para cantar junto.", mood: "Nostalgia de quem olha para trás e segue em frente.", colors: ["#475569", "#7c3aed"] },
  { title: "Evidências", artist: "Chitãozinho & Xororó", coverAlbum: "Cowboy Do Asfalto", coverCountry: "BR", origin: "Brasil", genre: "Sertanejo", family: "Brasileira", tags: ["romantico", "intenso", "melancolico"], energy: 2,
    lyrics: "Alguém tenta negar que ainda ama, mas todas as evidências mostram o contrário.", melody: "Dueto de vozes potentes e um refrão crescente.", mood: "Coração dividido, cantoria entre amigos.", colors: ["#b45309", "#4c1d95"] },
  { title: "O Sol", artist: "Vitor Kley", coverAlbum: "Adrenalizou", origin: "Brasil", genre: "Pop Rock", family: "Brasileira", tags: ["leve", "esperancoso", "acolhedor"], energy: 2,
    lyrics: "Pede ao sol que ilumine os dias e traga leveza para a vida.", melody: "Violão praiano e melodia simples e assobiável.", mood: "Manhã de sol com a janela aberta.", colors: ["#facc15", "#f97316"] },
  { title: "Deixa a Vida Me Levar", artist: "Zeca Pagodinho", coverAlbum: "Deixa a Vida Me Levar", coverCountry: "BR", origin: "Brasil", genre: "Samba", family: "Brasileira", tags: ["leve", "acolhedor", "esperancoso"], energy: 2,
    lyrics: "Fala de gratidão e de aceitar a vida como ela vem, sem pressa e sem drama.", melody: "Cavaquinho, pandeiro e coro de roda de samba.", mood: "Quintal com os amigos num domingo.", colors: ["#16a34a", "#ca8a04"] },
  { title: "Asa Branca", artist: "Luiz Gonzaga", coverAlbum: "Asa Branca - Single", origin: "Brasil", genre: "Baião", family: "Brasileira", tags: ["nostalgico", "melancolico", "acolhedor"], energy: 1,
    lyrics: "Conta a dor de deixar o sertão por causa da seca e a esperança de um dia voltar.", melody: "Sanfona, zabumba e triângulo em ritmo de baião.", mood: "Saudade da terra natal.", colors: ["#d97706", "#7f1d1d"] },

  // ----- Pop -----
  { title: "Someone Like You", artist: "Adele", origin: "Reino Unido", genre: "Pop / Soul", family: "Pop", tags: ["melancolico", "nostalgico", "intenso"], energy: 1,
    lyrics: "Reencontra um antigo amor que seguiu em frente e tenta aceitar o fim da história.", melody: "Apenas piano e uma voz poderosa e emocionada.", mood: "Chuva na janela e lembranças.", colors: ["#64748b", "#1e1b4b"] },
  { title: "drivers license", artist: "Olivia Rodrigo", origin: "Estados Unidos", genre: "Pop", family: "Pop", tags: ["melancolico", "nostalgico", "intenso"], energy: 1,
    lyrics: "Dirige sozinha pelas ruas que lembram o ex, logo depois de tirar a carteira de motorista.", melody: "Piano, camadas de voz e uma ponte que explode em emoção.", mood: "Carro à noite pelas ruas do bairro.", colors: ["#a78bfa", "#312e81"] },
  { title: "Flowers", artist: "Miley Cyrus", origin: "Estados Unidos", genre: "Pop / Disco", family: "Pop", tags: ["empoderador", "esperancoso", "leve"], energy: 2,
    lyrics: "Depois de um término, descobre que pode cuidar de si mesma e se amar sozinha.", melody: "Baixo dançante com influência disco e refrão marcante.", mood: "Dia de autocuidado e liberdade.", colors: ["#f472b6", "#f59e0b"] },
  { title: "Good as Hell", artist: "Lizzo", origin: "Estados Unidos", genre: "Pop / R&B", family: "Pop", tags: ["empoderador", "euforico", "energetico"], energy: 3,
    lyrics: "Um hino de autoestima: arrumar o cabelo, levantar a cabeça e deixar para trás quem não te valoriza.", melody: "Palmas, metais e uma batida animada.", mood: "Se arrumar para sair se sentindo incrível.", colors: ["#fb7185", "#7c3aed"] },
  { title: "Happy", artist: "Pharrell Williams", origin: "Estados Unidos", genre: "Pop / Soul", family: "Pop", tags: ["euforico", "leve", "energetico"], energy: 3,
    lyrics: "Fala de uma felicidade tão grande que nada consegue derrubar.", melody: "Palmas, baixo groovado e coro no estilo soul.", mood: "Dançar pela casa sem motivo.", colors: ["#facc15", "#ec4899"] },
  { title: "Golden Hour", artist: "JVKE", origin: "Estados Unidos", genre: "Pop", family: "Pop", tags: ["romantico", "leve", "euforico"], energy: 2,
    lyrics: "Descreve a pessoa amada iluminada pela luz dourada do fim de tarde.", melody: "Piano dramático, cordas e uma melodia que cresce.", mood: "Pôr do sol a dois.", colors: ["#f59e0b", "#be185d"] },
  { title: "Dynamite", artist: "BTS", origin: "Coreia do Sul", genre: "K-Pop / Disco-Pop", family: "Pop", tags: ["euforico", "leve", "energetico"], energy: 3,
    lyrics: "Uma música alegre sobre brilhar, dançar e espalhar boa energia.", melody: "Groove disco, metais e refrão explosivo.", mood: "Festa colorida, clima de verão.", colors: ["#f472b6", "#22d3ee"] },

  // ----- Rock & Alternativo -----
  { title: "Here Comes the Sun", artist: "The Beatles", origin: "Reino Unido", genre: "Rock / Pop", family: "Rock & Alternativo", tags: ["esperancoso", "leve", "acolhedor"], energy: 2,
    lyrics: "Celebra o fim de um inverno longo e a volta do sol, como um recomeço.", melody: "Violão brilhante, sintetizador Moog e melodia luminosa.", mood: "Primeiro dia de sol depois de muita chuva.", colors: ["#fde047", "#0369a1"] },
  { title: "Fix You", artist: "Coldplay", origin: "Reino Unido", genre: "Rock Alternativo", family: "Rock & Alternativo", tags: ["acolhedor", "esperancoso", "melancolico"], energy: 2,
    lyrics: "Promete apoio a alguém que está passando por perdas e decepções.", melody: "Começa com órgão e falsete e cresce até guitarras e bateria.", mood: "Consolo depois de um dia difícil.", colors: ["#38bdf8", "#1e1b4b"] },
  { title: "Mr. Brightside", artist: "The Killers", coverAlbum: "Hot Fuss", origin: "Estados Unidos", genre: "Rock Alternativo", family: "Rock & Alternativo", tags: ["intenso", "energetico", "melancolico"], energy: 3,
    lyrics: "Retrata o ciúme e a ansiedade de imaginar a pessoa amada com outro.", melody: "Guitarra acelerada e vocal urgente do começo ao fim.", mood: "Coração disparado, pista de dança cheia.", colors: ["#dc2626", "#18181b"] },
  { title: "Motion Sickness", artist: "Phoebe Bridgers", origin: "Estados Unidos", genre: "Indie Rock", family: "Rock & Alternativo", tags: ["intenso", "melancolico", "nostalgico"], energy: 2,
    lyrics: "Mistura raiva, mágoa e saudade ao falar de um relacionamento que fez mal.", melody: "Guitarras indie, voz suave e letra direta.", mood: "Desabafo na estrada.", colors: ["#94a3b8", "#334155"] },
  { title: "Electric Feel", artist: "MGMT", origin: "Estados Unidos", genre: "Indie / Psicodélico", family: "Rock & Alternativo", tags: ["euforico", "experimental", "leve"], energy: 2,
    lyrics: "Descreve uma atração tão forte que parece uma corrente elétrica.", melody: "Baixo funk, falsete e sintetizadores psicodélicos.", mood: "Festa estranha e divertida.", colors: ["#22d3ee", "#7c3aed"] },
  { title: "Space Song", artist: "Beach House", origin: "Estados Unidos", genre: "Dream Pop", family: "Rock & Alternativo", tags: ["melancolico", "nostalgico", "calmo"], energy: 1,
    lyrics: "Letra curta e poética sobre distância, perda e algo que ficou para trás.", melody: "Teclados etéreos, guitarra com eco e voz distante.", mood: "Olhar as estrelas sem pressa.", colors: ["#8b5cf6", "#0ea5e9"] },
  { title: "Only Shallow", artist: "My Bloody Valentine", coverAlbum: "loveless", origin: "Irlanda", genre: "Shoegaze", family: "Rock & Alternativo", tags: ["intenso", "experimental", "energetico"], energy: 3,
    lyrics: "A voz quase se perde no meio do som, deixando a letra misteriosa e sensorial.", melody: "Paredes de guitarra distorcida e voz sussurrada.", mood: "Sonho barulhento e hipnótico.", colors: ["#ec4899", "#312e81"] },
  { title: "Basket Case", artist: "Green Day", origin: "Estados Unidos", genre: "Punk Rock", family: "Rock & Alternativo", tags: ["intenso", "energetico", "empoderador"], energy: 3,
    lyrics: "Fala de ansiedade, paranoia e da sensação de estar perdendo o controle.", melody: "Guitarras rápidas e bateria acelerada.", mood: "Descarregar a tensão pulando.", colors: ["#84cc16", "#18181b"] },
  { title: "Don't Stop Me Now", artist: "Queen", coverAlbum: "Jazz", origin: "Reino Unido", genre: "Rock", family: "Rock & Alternativo", tags: ["euforico", "energetico", "empoderador"], energy: 3,
    lyrics: "Alguém se sentindo imbatível, feliz e cheio de energia, sem querer parar.", melody: "Piano acelerado e vocais grandiosos.", mood: "Celebração sem limites.", colors: ["#f43f5e", "#f59e0b"] },
  { title: "Your Hand in Mine", artist: "Explosions in the Sky", origin: "Estados Unidos", genre: "Post-Rock", family: "Rock & Alternativo", tags: ["intenso", "esperancoso", "instrumental"], energy: 2,
    lyrics: "Instrumental: a emoção é contada pelas guitarras, sem palavras.", melody: "Guitarras em camadas que crescem devagar até um ápice.", mood: "Amanhecer visto do alto de uma montanha.", colors: ["#0ea5e9", "#0f172a"] },

  // ----- Eletrônica -----
  { title: "Dancing On My Own", artist: "Robyn", origin: "Suécia", genre: "Electropop", family: "Eletrônica", tags: ["melancolico", "euforico", "energetico"], energy: 3,
    lyrics: "Na pista, vê a pessoa que ama com outra pessoa e continua dançando sozinha.", melody: "Sintetizadores pulsantes e batida constante.", mood: "Chorar e dançar ao mesmo tempo.", colors: ["#6366f1", "#ec4899"] },
  { title: "Midnight City", artist: "M83", origin: "França", genre: "Synth-pop", family: "Eletrônica", tags: ["euforico", "nostalgico", "energetico"], energy: 3,
    lyrics: "Imagens de uma cidade viva à noite, cheia de luzes e possibilidades.", melody: "Sintetizadores grandiosos e um solo de saxofone no final.", mood: "Dirigir pela cidade de madrugada.", colors: ["#a855f7", "#38bdf8"] },
  { title: "One More Time", artist: "Daft Punk", origin: "França", genre: "French House", family: "Eletrônica", tags: ["euforico", "energetico", "leve"], energy: 3,
    lyrics: "Um convite para celebrar e curtir a música mais uma vez.", melody: "Batida house, metais recortados e voz com efeito.", mood: "Pista de dança iluminada.", colors: ["#f97316", "#7c3aed"] },
  { title: "Strobe", artist: "deadmau5", coverAlbum: "For Lack of a Better Name", origin: "Canadá", genre: "Progressive House", family: "Eletrônica", tags: ["foco", "intenso", "instrumental"], energy: 2,
    lyrics: "Instrumental, sem letra.", melody: "Introdução longa e sintetizadores que crescem aos poucos.", mood: "Concentração total, como uma viagem.", colors: ["#10b981", "#1e3a8a"] },
  { title: "Weightless", artist: "Marconi Union", coverAlbum: "Weightless (Ambient Transmission, Vol. 2)", origin: "Reino Unido", genre: "Ambient", family: "Eletrônica", tags: ["calmo", "foco", "instrumental"], energy: 1,
    lyrics: "Instrumental, criado para ajudar a relaxar.", melody: "Notas longas, ritmo lento e texturas suaves.", mood: "Respirar fundo e desacelerar.", colors: ["#93c5fd", "#1e40af"] },

  // ----- Soul & R&B -----
  { title: "Redbone", artist: "Childish Gambino", origin: "Estados Unidos", genre: "Funk / Soul", family: "Soul & R&B", tags: ["romantico", "intenso", "experimental"], energy: 1,
    lyrics: "Fala de desconfiança em um relacionamento e de ficar atento ao que acontece.", melody: "Groove lento inspirado no funk dos anos 70 e falsete marcante.", mood: "Noite quente e misteriosa.", colors: ["#b91c1c", "#1c1917"] },
  { title: "Pink + White", artist: "Frank Ocean", origin: "Estados Unidos", genre: "R&B", family: "Soul & R&B", tags: ["nostalgico", "calmo", "romantico"], energy: 1,
    lyrics: "Memórias afetivas da juventude, da natureza e de quem ensinou coisas importantes.", melody: "Piano, cordas suaves e vocais de apoio delicados.", mood: "Tarde de verão relembrando o passado.", colors: ["#f9a8d4", "#7c3aed"] },
  { title: "Feeling Good", artist: "Nina Simone", origin: "Estados Unidos", genre: "Jazz / Soul", family: "Soul & R&B", tags: ["empoderador", "esperancoso", "intenso"], energy: 2,
    lyrics: "Celebra um novo dia e uma nova vida, com sensação de liberdade.", melody: "Começa só com a voz e explode em uma orquestra de metais.", mood: "Renascimento, peito aberto.", colors: ["#fbbf24", "#9a3412"] },
  { title: "Ain't No Mountain High Enough", artist: "Marvin Gaye & Tammi Terrell", coverAlbum: "United", origin: "Estados Unidos", genre: "Soul / Motown", family: "Soul & R&B", tags: ["romantico", "euforico", "esperancoso"], energy: 3,
    lyrics: "Promessa de que nenhuma distância vai impedir duas pessoas de se encontrarem.", melody: "Dueto vibrante, cordas e percussão Motown.", mood: "Amor que atravessa qualquer obstáculo.", colors: ["#f472b6", "#7e22ce"] },
  { title: "Rise Up", artist: "Andra Day", origin: "Estados Unidos", genre: "Soul", family: "Soul & R&B", tags: ["empoderador", "esperancoso", "acolhedor"], energy: 2,
    lyrics: "Fala de levantar quantas vezes for preciso e de não desistir.", melody: "Piano, voz potente e crescimento emocionante.", mood: "Força para atravessar um momento difícil.", colors: ["#facc15", "#c2410c"] },
  { title: "Oh Happy Day", artist: "The Edwin Hawkins Singers", coverAlbum: "Let Us Go Into The House Of The Lord", origin: "Estados Unidos", genre: "Gospel", family: "Soul & R&B", tags: ["euforico", "esperancoso", "acolhedor"], energy: 2,
    lyrics: "Um canto de gratidão e alegria por um dia especial.", melody: "Coral gospel, palmas e piano.", mood: "Alegria coletiva que contagia.", colors: ["#fde047", "#b45309"] },

  // ----- Jazz & Instrumental -----
  { title: "Gymnopédie No. 1", artist: "Erik Satie", findCover: false, origin: "França", genre: "Música Clássica / Piano", family: "Jazz & Instrumental", tags: ["calmo", "melancolico", "instrumental", "foco"], energy: 1,
    lyrics: "Instrumental para piano solo.", melody: "Melodia lenta e simples, cheia de pausas.", mood: "Manhã cinzenta e silenciosa.", colors: ["#cbd5e1", "#475569"] },
  { title: "Clair de Lune", artist: "Claude Debussy", findCover: false, origin: "França", genre: "Música Clássica / Piano", family: "Jazz & Instrumental", tags: ["calmo", "romantico", "instrumental", "foco"], energy: 1,
    lyrics: "Instrumental inspirado na luz do luar.", melody: "Piano delicado e sonhador, com notas que fluem como água.", mood: "Noite de lua cheia.", colors: ["#93c5fd", "#312e81"] },
  { title: "Experience", artist: "Ludovico Einaudi", coverAlbum: "In A Time Lapse (Deluxe)", origin: "Itália", genre: "Neoclássico", family: "Jazz & Instrumental", tags: ["intenso", "esperancoso", "instrumental"], energy: 2,
    lyrics: "Instrumental com piano e cordas.", melody: "Padrão repetitivo de piano que vai ganhando cordas e intensidade.", mood: "Cena de filme em que tudo muda.", colors: ["#eab308", "#0369a1"] },
  { title: "Take Five", artist: "The Dave Brubeck Quartet", coverAlbum: "Time Out", origin: "Estados Unidos", genre: "Jazz", family: "Jazz & Instrumental", tags: ["calmo", "foco", "instrumental", "experimental"], energy: 2,
    lyrics: "Instrumental conduzido pelo saxofone.", melody: "Compasso incomum de cinco tempos, sax suave e piano marcado.", mood: "Café com jazz numa tarde tranquila.", colors: ["#b45309", "#1c1917"] },

  // ----- Folk & Acústico -----
  { title: "Holocene", artist: "Bon Iver", origin: "Estados Unidos", genre: "Indie Folk", family: "Folk & Acústico", tags: ["calmo", "nostalgico", "melancolico"], energy: 1,
    lyrics: "Reflete sobre se sentir pequeno diante do mundo e sobre memórias do passado.", melody: "Violão dedilhado, falsete e arranjo que cresce suavemente.", mood: "Paisagem de inverno, pensamentos longos.", colors: ["#64748b", "#0f766e"] },
  { title: "Fast Car", artist: "Tracy Chapman", origin: "Estados Unidos", genre: "Folk", family: "Folk & Acústico", tags: ["nostalgico", "esperancoso", "melancolico"], energy: 1,
    lyrics: "Sonha em fugir de uma vida difícil em um carro veloz e começar de novo.", melody: "Riff de violão marcante e voz grave e calma.", mood: "Estrada aberta e vontade de mudar.", colors: ["#f59e0b", "#7c2d12"] },

  // ----- Hip-Hop & Rap -----
  { title: "Alright", artist: "Kendrick Lamar", origin: "Estados Unidos", genre: "Hip-Hop / Jazz Rap", family: "Hip-Hop & Rap", tags: ["empoderador", "esperancoso", "intenso"], energy: 2,
    lyrics: "Em meio a problemas e injustiças, repete a certeza de que tudo vai ficar bem.", melody: "Batida com influência de jazz, saxofone e refrão marcante.", mood: "Resistência e esperança coletiva.", colors: ["#7c3aed", "#dc2626"] },
  { title: "AmarElo", artist: "Emicida", coverAlbum: "AmarElo", origin: "Brasil", genre: "Rap", family: "Hip-Hop & Rap", tags: ["empoderador", "esperancoso", "intenso"], energy: 2,
    lyrics: "Com Majur e Pabllo Vittar, fala de superar a dor e escolher viver, com trecho de Belchior.", melody: "Rap com sample de MPB e refrão cantado.", mood: "Renascimento depois de um período difícil.", colors: ["#facc15", "#16a34a"] },

  // ----- Música do mundo -----
  { title: "Ó Gente da Minha Terra", artist: "Mariza", origin: "Portugal", genre: "Fado", family: "Música do Mundo", tags: ["nostalgico", "melancolico", "intenso"], energy: 1,
    lyrics: "Poema de Amália Rodrigues sobre a tristeza e a saudade que fazem parte do povo português.", melody: "Guitarra portuguesa e voz dramática e emocionada.", mood: "Rua antiga de Lisboa à noite.", colors: ["#a78bfa", "#1e1b4b"] },
  { title: "Three Little Birds", artist: "Bob Marley & The Wailers", coverAlbum: "Exodus (2013 Remaster)", origin: "Jamaica", genre: "Reggae", family: "Música do Mundo", tags: ["leve", "esperancoso", "acolhedor"], energy: 2,
    lyrics: "Pede para não se preocupar, porque cada coisa vai ficar bem.", melody: "Guitarra no contratempo, baixo grave e coro suave.", mood: "Varanda ensolarada, mente tranquila.", colors: ["#16a34a", "#ca8a04"] },
  { title: "Latinoamérica", artist: "Calle 13", origin: "Porto Rico", genre: "Música Latina / Rap", family: "Música do Mundo", tags: ["empoderador", "intenso", "nostalgico"], energy: 2,
    lyrics: "Celebra a identidade, a história e a força dos povos da América Latina.", melody: "Instrumentos andinos, percussão e vozes convidadas.", mood: "Orgulho das raízes.", colors: ["#ef4444", "#2563eb"] },
  { title: "Water", artist: "Tyla", origin: "África do Sul", genre: "Amapiano", family: "Música do Mundo", tags: ["romantico", "euforico", "leve"], energy: 2,
    lyrics: "Fala de atração e vontade de dançar perto de alguém especial.", melody: "Batida de amapiano com log drum e voz suave.", mood: "Noite quente de verão.", colors: ["#06b6d4", "#be185d"] },
  { title: "Calm Down", artist: "Rema", origin: "Nigéria", genre: "Afrobeats", family: "Música do Mundo", tags: ["romantico", "leve", "calmo"], energy: 2,
    lyrics: "Tenta conquistar uma garota e pede que ela se acalme e dê uma chance.", melody: "Ritmo afrobeats relaxado e melodia grudenta.", mood: "Fim de tarde descontraído.", colors: ["#fb7185", "#f59e0b"] },
  { title: "DÁKITI", artist: "Bad Bunny & Jhay Cortez", origin: "Porto Rico", genre: "Reggaeton", family: "Música do Mundo", tags: ["euforico", "romantico", "energetico"], energy: 3,
    lyrics: "Fala de uma noite de festa e de atração por alguém.", melody: "Batida eletrônica sombria com ritmo de reggaeton.", mood: "Balada à meia-noite.", colors: ["#0ea5e9", "#7c3aed"] }
];

// Slides do carrossel da Home
const SLIDES = [
  { img: "1493225457124-a3eb161ffa5f", alt: "Artista com os braços erguidos em meio à fumaça e às luzes do palco", title: "Sentir junto", text: "A música transforma emoções individuais em experiências coletivas." },
  { img: "1470225620780-dba8ba36b745", alt: "Mãos de um DJ sobre uma mesa de som iluminada em roxo", title: "Energia que pulsa", text: "Dias de euforia pedem batidas que acompanham o coração acelerado." },
  { img: "1508700115892-45ecd05ae2ad", alt: "Letreiro em neon com a frase 'you are what you listen to' em uma parede de tijolos", title: "Você é o que você escuta", text: "Cada trilha conta um pouco da sua história." },
  { img: "1415201364774-f6f0bb35f28f", alt: "Músicos tocando saxofone em um palco com luz dourada", title: "Descobrir sem fronteiras", text: "Jazz, afrobeat, fado, k-indie: o FEELS te leva para longe da bolha." },
  { img: "1458560871784-56d23406c091", alt: "Agulha de um toca-discos sobre um disco de vinil", title: "Memórias em cada faixa", text: "Algumas músicas guardam lugares, pessoas e épocas inteiras." }
];

// Playlists em destaque (as músicas são buscadas no catálogo pela característica "tag")
const PLAYLISTS = [
  { title: "Late Night Feelings", desc: "Para pensar na vida quando a casa fica em silêncio.", tag: "melancolico", img: "1516280440614-37939bbacd81", alt: "Microfone em um palco escuro com luz alaranjada ao fundo" },
  { title: "Golden Hour Energy", desc: "Batidas eufóricas para celebrar qualquer conquista.", tag: "euforico", img: "1514525253161-7a46d19cd819", alt: "Show com luzes coloridas e confetes sobre a plateia" },
  { title: "Soft Focus", desc: "Instrumentais e texturas para estudar ou trabalhar.", tag: "foco", img: "1505740420928-5e560c06d30e", alt: "Fones de ouvido pretos sobre um fundo amarelo" },
  { title: "Saudade Club", desc: "Lembranças boas, cidades antigas e pessoas queridas.", tag: "nostalgico", img: "1496293455970-f8581aae0e3b", alt: "Toca-discos com vinil laranja ao lado de uma janela" },
  { title: "New Beginnings", desc: "Esperança e leveza para começar de novo.", tag: "esperancoso", img: "1511379938547-c1f69419868d", alt: "Quarto iluminado pelo sol com violões e guitarras" },
  { title: "Love Notes", desc: "Canções para quem está apaixonado (ou quer estar).", tag: "romantico", img: "1520523839897-bd0b52f945a0", alt: "Teclas de um piano antigo sob luz suave" }
];

// Artistas que aparecem como "recomendados" na Home (nomes do catálogo)
const FEATURED_ARTISTS = ["Mariza", "Emicida", "Tyla", "Bon Iver", "Nina Simone", "Calle 13", "Phoebe Bridgers", "Jorge Ben Jor"];

/*
  Fotos reais dos artistas (Wikimedia Commons, licenças livres).
  - src: endereço da foto
  - alt: texto alternativo (descreve quem aparece na foto)
  - position: enquadramento do rosto dentro do círculo (usado no object-position)
  - credit: autor e licença (exigido pelas licenças Creative Commons)
  Se a foto não carregar, o círculo colorido com as iniciais continua aparecendo.
*/
const WIKIMEDIA = "https://thumb.wikimedia.org/wikipedia/commons/thumb/";
// Fotos menores que 500px são usadas no tamanho original (o Commons não gera miniatura maior)
const WIKIMEDIA_ORIGINAL = "https://upload.wikimedia.org/wikipedia/commons/";
const ARTIST_PHOTOS = {
  "Mariza": {
    src: WIKIMEDIA + "7/73/Mariza%2C_Fado_singer_%28November_2022%29_%28cropped%29.jpg/500px-Mariza%2C_Fado_singer_%28November_2022%29_%28cropped%29.jpg",
    alt: "Mariza cantando ao microfone em um show",
    position: "50% 18%",
    credit: "Secretaría de Cultura de la Ciudad de México, CC BY 2.0"
  },
  "Emicida": {
    src: WIKIMEDIA + "2/2e/Emicida_Festival_Sensacional_2020.jpg/500px-Emicida_Festival_Sensacional_2020.jpg",
    alt: "Emicida no palco do Festival Sensacional",
    position: "45% 22%",
    credit: "Bruno Figueiredo / Festival Sensacional, CC BY-SA 2.0"
  },
  "Tyla": {
    src: WIKIMEDIA + "a/ad/Tyla_at_2026_Montreux_Jazz_Festival_2_%28cropped%29.jpg/500px-Tyla_at_2026_Montreux_Jazz_Festival_2_%28cropped%29.jpg",
    alt: "Tyla cantando no Montreux Jazz Festival",
    position: "45% 22%",
    credit: "Janeirohy, CC BY-SA 4.0"
  },
  "Bon Iver": {
    src: WIKIMEDIA + "c/c4/Primavera19_-6_%2848986116446%29_%28cropped%29.jpg/500px-Primavera19_-6_%2848986116446%29_%28cropped%29.jpg",
    alt: "Justin Vernon, criador e vocalista do Bon Iver, no festival Primavera Sound",
    position: "50% 28%",
    credit: "Raph_PH, CC BY 2.0"
  },
  "Nina Simone": {
    src: WIKIMEDIA + "8/89/Nina_Simone_-1969.jpg/500px-Nina_Simone_-1969.jpg",
    alt: "Retrato em preto e branco de Nina Simone em 1969",
    position: "50% 25%",
    credit: "Gerrit de Bruin, CC BY 4.0"
  },
  "Calle 13": {
    src: WIKIMEDIA + "f/fb/Residente_-_Selvatic_Festival_Malaga_-_July_2025-08_%28cropped%29.jpg/500px-Residente_-_Selvatic_Festival_Malaga_-_July_2025-08_%28cropped%29.jpg",
    alt: "Residente, vocalista do Calle 13, cantando ao microfone",
    position: "60% 30%",
    credit: "Pedro J Pacheco, CC BY-SA 4.0"
  },
  "Phoebe Bridgers": {
    src: WIKIMEDIA + "3/3c/BoygeniusKingstonEarly240823_%2829_of_45%29_%2853138924957%29_Cropped.jpg/500px-BoygeniusKingstonEarly240823_%2829_of_45%29_%2853138924957%29_Cropped.jpg",
    alt: "Phoebe Bridgers sorrindo no palco",
    position: "50% 30%",
    credit: "Raph_PH, CC BY 2.0"
  },
  "Jorge Ben Jor": {
    src: WIKIMEDIA + "5/58/Jorge_Ben%2C_1972.jpg/500px-Jorge_Ben%2C_1972.jpg",
    alt: "Jorge Ben Jor cantando e tocando violão em 1972, em foto preto e branco",
    position: "55% 14%",
    credit: "Foto Carlos, domínio público"
  },

  // Demais artistas do catálogo (usados nos cards de artista do Discover).
  // Mesmo método: foto do Commons, enquadramento, texto alternativo e crédito.
  // Para grupos cuja foto completa ficaria pequena no círculo, usamos o vocalista ou líder.
  // Marconi Union não tem foto livre no Commons: continua com o círculo e as iniciais.
  "Ana Vilela": {
    src: WIKIMEDIA + "c/c8/Ana_Vilela_Teatro_Viradalata_2017_%2833389874900%29_%28cropped%29.jpg/500px-Ana_Vilela_Teatro_Viradalata_2017_%2833389874900%29_%28cropped%29.jpg",
    alt: "Ana Vilela cantando ao microfone em um teatro",
    position: "50% 5%",
    credit: "Teca Lamboglia, CC BY-SA 2.0"
  },
  "Tom Jobim": {
    src: WIKIMEDIA + "e/ed/Ant%C3%B4nio_Carlos_Jobim_%28cropped%29.jpg/500px-Ant%C3%B4nio_Carlos_Jobim_%28cropped%29.jpg",
    alt: "Retrato em preto e branco de Tom Jobim",
    position: "50% 30%",
    credit: "Autor desconhecido (restauração: PerfectSoundWhatever), domínio público"
  },
  "Caetano Veloso": {
    src: WIKIMEDIA + "9/95/Caetano_Veloso_entrevista_Haddad_%C2%B7_23-06-2022_%C2%B7_S%C3%A3o_Paulo_%28SP%29_%2852433690124%29_%28cropped%29.jpg/500px-Caetano_Veloso_entrevista_Haddad_%C2%B7_23-06-2022_%C2%B7_S%C3%A3o_Paulo_%28SP%29_%2852433690124%29_%28cropped%29.jpg",
    alt: "Caetano Veloso, de óculos, durante uma entrevista em 2022",
    position: "50% 25%",
    credit: "Fora do Eixo, CC BY-SA 2.0"
  },
  "Legião Urbana": {
    src: WIKIMEDIA + "b/ba/Livreto_Legi%C3%A3o_Urbana_%28cropped%29.jpg/500px-Livreto_Legi%C3%A3o_Urbana_%28cropped%29.jpg",
    alt: "Foto dos integrantes da Legião Urbana no encarte de um disco",
    position: "40% 15%",
    credit: "Cassio Sabacão, CC BY 4.0"
  },
  "Chitãozinho & Xororó": {
    src: WIKIMEDIA + "4/42/Chit%C3%A3ozinho_%26_Xoror%C3%B3_-_Tom_Brasil_%2836014882534%29.jpg/500px-Chit%C3%A3ozinho_%26_Xoror%C3%B3_-_Tom_Brasil_%2836014882534%29.jpg",
    alt: "Chitãozinho e Xororó cantando juntos no palco",
    position: "50% 12%",
    credit: "Teca Lamboglia, CC BY 2.0"
  },
  "Vitor Kley": {
    src: WIKIMEDIA + "5/54/NAVE_-_Vitor_Kley_Espa%C3%A7o_das_Am%C3%A9ricas_%2847510950942%29_%28cropped%29.jpg/500px-NAVE_-_Vitor_Kley_Espa%C3%A7o_das_Am%C3%A9ricas_%2847510950942%29_%28cropped%29.jpg",
    alt: "Vitor Kley sorrindo no palco",
    position: "50% 15%",
    credit: "Teca Lamboglia, CC BY-SA 2.0"
  },
  "Zeca Pagodinho": {
    src: WIKIMEDIA + "b/b8/Abertura_do_Carnaval_2024_%2853519886801%29_%28cropped%29.jpg/500px-Abertura_do_Carnaval_2024_%2853519886801%29_%28cropped%29.jpg",
    alt: "Zeca Pagodinho na abertura do Carnaval de 2024",
    position: "50% 20%",
    credit: "Governo do Estado de São Paulo, CC BY 2.0"
  },
  "Luiz Gonzaga": {
    src: WIKIMEDIA_ORIGINAL + "f/fd/Luiz_Gonzaga_1988.png",
    alt: "Luiz Gonzaga com chapéu de couro e óculos escuros, em 1988",
    position: "50% 45%",
    credit: "Mauro Coelho, domínio público"
  },
  "Adele": {
    src: WIKIMEDIA + "7/7c/Adele_2016.jpg/500px-Adele_2016.jpg",
    alt: "Adele sorrindo, em 2016",
    position: "50% 30%",
    credit: "Marc E., CC BY 2.0"
  },
  "Olivia Rodrigo": {
    src: WIKIMEDIA + "6/68/Glasto2025-546_%28cropped%29_2.jpg/500px-Glasto2025-546_%28cropped%29_2.jpg",
    alt: "Olivia Rodrigo no palco do festival de Glastonbury",
    position: "50% 8%",
    credit: "Raph_PH, CC BY 4.0"
  },
  "Miley Cyrus": {
    src: WIKIMEDIA + "5/52/Miley_Cyrus_Primavera19_-226_%2848986293772%29_%28cropped%29.jpg/500px-Miley_Cyrus_Primavera19_-226_%2848986293772%29_%28cropped%29.jpg",
    alt: "Miley Cyrus cantando no festival Primavera Sound",
    position: "50% 20%",
    credit: "Raphael Pour-Hashemi, CC BY 2.0"
  },
  "Lizzo": {
    src: WIKIMEDIA_ORIGINAL + "1/16/Lizzo_September_2025.png",
    alt: "Retrato de Lizzo, em 2025",
    position: "50% 25%",
    credit: "MILLION DOLLAZ WORTH OF GAME, CC BY 3.0"
  },
  "Pharrell Williams": {
    src: WIKIMEDIA + "4/4f/Pharrell_Williams_2024_%2854133384149%29.jpg/500px-Pharrell_Williams_2024_%2854133384149%29.jpg",
    alt: "Pharrell Williams de boné e óculos escuros, em 2024",
    position: "50% 30%",
    credit: "Ramsey Cardy / Sportsfile para Web Summit, CC BY 2.0"
  },
  "JVKE": {
    src: WIKIMEDIA + "9/9a/JVKE_performing_in_2023.png/500px-JVKE_performing_in_2023.png",
    alt: "JVKE cantando ao microfone em um show",
    position: "50% 20%",
    credit: "The2Woodies, CC BY 3.0"
  },
  "BTS": {
    src: WIKIMEDIA + "7/73/BTS_during_a_White_House_press_conference_May_31%2C_2022_%28cropped%29.jpg/500px-BTS_during_a_White_House_press_conference_May_31%2C_2022_%28cropped%29.jpg",
    alt: "Os sete integrantes do BTS na Casa Branca, em 2022",
    position: "50% 50%",
    credit: "The White House, domínio público"
  },
  "The Beatles": {
    src: WIKIMEDIA + "4/42/The_Beatles_1963_Dezo_Hoffman_Capitol_Records_press_photo_2.jpg/500px-The_Beatles_1963_Dezo_Hoffman_Capitol_Records_press_photo_2.jpg",
    alt: "Os quatro Beatles sorrindo em foto preto e branco de 1963",
    position: "50% 40%",
    credit: "Dezo Hoffmann / Capitol Records, domínio público"
  },
  "Coldplay": {
    src: WIKIMEDIA + "6/68/ChrisMartinManch030623_%28cropped%29.jpg/500px-ChrisMartinManch030623_%28cropped%29.jpg",
    alt: "Chris Martin, vocalista do Coldplay, cantando no palco",
    position: "50% 15%",
    credit: "Raph_PH, CC BY 2.0"
  },
  "The Killers": {
    src: WIKIMEDIA + "6/6e/Brandon_Flowers_by_Sarah_Junker.jpg/500px-Brandon_Flowers_by_Sarah_Junker.jpg",
    alt: "Brandon Flowers, vocalista do The Killers, cantando ao microfone",
    position: "50% 25%",
    credit: "Sarah Junker, CC BY-SA 4.0"
  },
  "MGMT": {
    src: WIKIMEDIA + "b/b2/MGMT_Osheaga_%28cropped%29.jpg/500px-MGMT_Osheaga_%28cropped%29.jpg",
    alt: "A banda MGMT tocando no festival Osheaga",
    position: "45% 50%",
    credit: "Mars3, CC BY-SA 4.0"
  },
  "Beach House": {
    src: WIKIMEDIA + "7/72/Beach_House_at_House_of_Blues_San_Diego_on_July_1_2012.jpg/500px-Beach_House_at_House_of_Blues_San_Diego_on_July_1_2012.jpg",
    alt: "A banda Beach House tocando no palco",
    position: "45% 50%",
    credit: "Tristan Loper, CC BY-SA 2.0"
  },
  "My Bloody Valentine": {
    src: WIKIMEDIA + "7/79/Kevin_Shields_%282008%29.jpg/500px-Kevin_Shields_%282008%29.jpg",
    alt: "Kevin Shields, guitarrista e vocalista do My Bloody Valentine, no palco",
    position: "50% 20%",
    credit: "Graham from London, UK, CC BY-SA 2.0"
  },
  "Green Day": {
    src: WIKIMEDIA + "9/99/GreenDayIOW230624_%28307_of_367%29_%28cropped%29.jpg/500px-GreenDayIOW230624_%28307_of_367%29_%28cropped%29.jpg",
    alt: "Billie Joe Armstrong, vocalista do Green Day, tocando guitarra",
    position: "50% 8%",
    credit: "Raph_PH, CC BY 2.0"
  },
  "Queen": {
    src: WIKIMEDIA + "3/36/Freddie_Mercury_at_Live_Aid_%281985%29.jpg/500px-Freddie_Mercury_at_Live_Aid_%281985%29.jpg",
    alt: "Freddie Mercury, vocalista do Queen, ao piano no Live Aid em 1985",
    position: "50% 15%",
    credit: "Autor desconhecido, domínio público"
  },
  "Explosions in the Sky": {
    src: WIKIMEDIA + "d/d6/Explosions_in_the_Sky.jpg/500px-Explosions_in_the_Sky.jpg",
    alt: "Os integrantes do Explosions in the Sky",
    position: "50% 40%",
    credit: "Greg Neate, CC BY 2.0"
  },
  "Robyn": {
    src: WIKIMEDIA + "0/05/Robyn_face.jpg/500px-Robyn_face.jpg",
    alt: "Retrato de Robyn",
    position: "50% 20%",
    credit: "Lewis Chaplin, CC BY-SA 3.0"
  },
  "M83": {
    src: WIKIMEDIA + "8/85/M83_performing_in_Boston%2C_2016.jpg/500px-M83_performing_in_Boston%2C_2016.jpg",
    alt: "O M83 se apresentando em Boston, em 2016",
    position: "45% 50%",
    credit: "Ben Stas / DigBoston, CC BY 2.0"
  },
  "Daft Punk": {
    src: WIKIMEDIA + "6/68/Daft_Punk_in_2013_2-_centered.jpg/500px-Daft_Punk_in_2013_2-_centered.jpg",
    alt: "Os dois integrantes do Daft Punk com seus capacetes, em 2013",
    position: "50% 40%",
    credit: "Sony Music Entertainment (edição: W.carter), CC BY 4.0"
  },
  "deadmau5": {
    src: WIKIMEDIA + "b/b8/Deadmau5_Belknap_Park_2023_%28cropped%29.jpg/500px-Deadmau5_Belknap_Park_2023_%28cropped%29.jpg",
    alt: "deadmau5 com o capacete de rato em um show",
    position: "50% 10%",
    credit: "GoatLordServant, CC BY 4.0"
  },
  "Childish Gambino": {
    src: WIKIMEDIA + "2/2a/Donald_Glover_TIFF_2015.jpg/500px-Donald_Glover_TIFF_2015.jpg",
    alt: "Donald Glover, o Childish Gambino, em 2015",
    position: "50% 25%",
    credit: "Bill Ingalls, domínio público"
  },
  "Frank Ocean": {
    src: WIKIMEDIA + "e/e3/Frank_Ocean_2022_Blonded.jpg/500px-Frank_Ocean_2022_Blonded.jpg",
    alt: "Retrato de Frank Ocean, em 2022",
    position: "50% 30%",
    credit: "Andras Ladocsi, CC BY-SA 4.0"
  },
  "Marvin Gaye & Tammi Terrell": {
    src: WIKIMEDIA + "0/0a/Marvin_Gaye_in_1973.jpg/500px-Marvin_Gaye_in_1973.jpg",
    alt: "Marvin Gaye sorrindo, em 1973",
    position: "50% 35%",
    credit: "Autor desconhecido, domínio público"
  },
  "Andra Day": {
    src: WIKIMEDIA + "1/1f/Andra_Day_Is_This_Thing_On-15_%28cropped%29.jpg/500px-Andra_Day_Is_This_Thing_On-15_%28cropped%29.jpg",
    alt: "Retrato de Andra Day",
    position: "50% 20%",
    credit: "Bryan Berlin, CC BY-SA 4.0"
  },
  "The Edwin Hawkins Singers": {
    src: WIKIMEDIA + "e/e6/Grand_Gala_du_Disque_in_RAI_Amsterdam._Repetities._Edwin_Hawkins_Singers%2C_Bestanddeelnr_923-2984.jpg/500px-Grand_Gala_du_Disque_in_RAI_Amsterdam._Repetities._Edwin_Hawkins_Singers%2C_Bestanddeelnr_923-2984.jpg",
    alt: "O coral The Edwin Hawkins Singers em um palco, em foto preto e branco",
    position: "50% 55%",
    credit: "Rob Mieremet / Anefo, CC0"
  },
  "Erik Satie": {
    src: WIKIMEDIA + "5/58/Ericsatie.jpg/500px-Ericsatie.jpg",
    alt: "Retrato antigo de Erik Satie",
    position: "50% 20%",
    credit: "Henri Manuel, domínio público"
  },
  "Claude Debussy": {
    src: WIKIMEDIA + "c/c3/Claude_Debussy_by_Atelier_Nadar.jpg/500px-Claude_Debussy_by_Atelier_Nadar.jpg",
    alt: "Retrato antigo de Claude Debussy",
    position: "50% 25%",
    credit: "Atelier Nadar (restauração: Adam Cuerden), domínio público"
  },
  "Ludovico Einaudi": {
    src: WIKIMEDIA_ORIGINAL + "e/e5/Ludovico_Einaudi_in_Tehran_12_%28cropped%292.jpg",
    alt: "Ludovico Einaudi, de óculos, em Teerã",
    position: "50% 15%",
    credit: "Meghdad Madadi, CC BY 4.0"
  },
  "The Dave Brubeck Quartet": {
    src: WIKIMEDIA + "b/bc/Dave_Brubeck_%281964%29.jpg/500px-Dave_Brubeck_%281964%29.jpg",
    alt: "Dave Brubeck, líder do The Dave Brubeck Quartet, em 1964",
    position: "50% 20%",
    credit: "Jack de Nijs / Anefo, CC BY-SA 3.0"
  },
  "Tracy Chapman": {
    src: WIKIMEDIA + "5/5e/Tracy_Chapman_3.jpg/500px-Tracy_Chapman_3.jpg",
    alt: "Tracy Chapman cantando e tocando violão",
    position: "50% 8%",
    credit: "Hans Hillewaert, CC BY-SA 4.0"
  },
  "Kendrick Lamar": {
    src: WIKIMEDIA + "1/18/KendrickSZASPurs230725-144_%28cropped%29_desaturated.jpg/500px-KendrickSZASPurs230725-144_%28cropped%29_desaturated.jpg",
    alt: "Kendrick Lamar de boné no palco",
    position: "50% 10%",
    credit: "Raph_PH, CC BY 4.0"
  },
  "Bob Marley & The Wailers": {
    src: WIKIMEDIA + "d/d6/Bob_Marley_circa_1976_%28cropped%29.jpg/500px-Bob_Marley_circa_1976_%28cropped%29.jpg",
    alt: "Bob Marley sorrindo, por volta de 1976",
    position: "50% 18%",
    credit: "Autor não creditado, domínio público"
  },
  "Rema": {
    src: WIKIMEDIA + "9/9f/Rema_Performing_live_in_Boston_%28May_2025%29_%28cropped%29.jpg/500px-Rema_Performing_live_in_Boston_%28May_2025%29_%28cropped%29.jpg",
    alt: "Rema cantando ao microfone em Boston, em 2025",
    position: "50% 30%",
    credit: "Osaym, CC BY-SA 4.0"
  },
  "Bad Bunny & Jhay Cortez": {
    src: WIKIMEDIA + "b/b1/Bad_Bunny_2019_by_Glenn_Francis_%28cropped%29.jpg/500px-Bad_Bunny_2019_by_Glenn_Francis_%28cropped%29.jpg",
    alt: "Bad Bunny de óculos escuros, em 2019",
    position: "50% 25%",
    credit: "Toglenn, CC BY-SA 4.0"
  }
};

// Lançamentos em destaque (álbuns reais; "date" é o ano de lançamento)
// As capas reais são buscadas na API do iTunes (loadAlbumCover); "colors" é a capa de reserva.
const RELEASES = [
  { title: "Caju", artist: "Liniker", type: "Álbum", date: "2024", colors: ["#f97316", "#be185d"] },
  { title: "GNX", artist: "Kendrick Lamar", type: "Álbum", date: "2024", colors: ["#18181b", "#7c3aed"] },
  { title: "Hit Me Hard and Soft", artist: "Billie Eilish", type: "Álbum", date: "2024", colors: ["#38bdf8", "#1e1b4b"] },
  { title: "Brat", artist: "Charli XCX", type: "Álbum", date: "2024", colors: ["#84cc16", "#14532d"] },
  { title: "Short n' Sweet", artist: "Sabrina Carpenter", type: "Álbum", date: "2024", colors: ["#f9a8d4", "#2563eb"] },
  { title: "Debí Tirar Más Fotos", artist: "Bad Bunny", type: "Álbum", date: "2025", colors: ["#16a34a", "#dc2626"] }
];

// Álbuns clássicos em destaque no Discover (álbuns reais)
// coverCountry (opcional): loja do iTunes onde o álbum existe, quando não está na loja dos EUA
const ALBUMS = [
  { title: "Clube da Esquina", artist: "Milton Nascimento & Lô Borges", info: "MPB · 1972", colors: ["#d97706", "#44403c"] },
  { title: "Elis & Tom", artist: "Elis Regina & Tom Jobim", info: "Bossa Nova · 1974", coverCountry: "BR", colors: ["#06b6d4", "#1e3a8a"] },
  { title: "Blonde", artist: "Frank Ocean", info: "R&B · 2016", colors: ["#f9a8d4", "#7c3aed"] },
  { title: "To Pimp a Butterfly", artist: "Kendrick Lamar", info: "Hip-Hop · 2015", colors: ["#f59e0b", "#18181b"] },
  { title: "Rumours", artist: "Fleetwood Mac", info: "Rock · 1977", colors: ["#a78bfa", "#312e81"] },
  { title: "Buena Vista Social Club", artist: "Buena Vista Social Club", info: "Son Cubano · 1997", colors: ["#ef4444", "#ca8a04"] }
];

// Recomendações editoriais
const EDITORIALS = [
  { tag: "Lista", title: "5 músicas para quem está recomeçando", img: "1501386761578-eac5c94b800a", alt: "Plateia animada com os braços para cima em um show",
    summary: "Canções sobre coragem, mudança e esperança vindas de lugares bem diferentes.",
    more: "Comece com “Trem-Bala”, de Ana Vilela, siga com “Here Comes the Sun”, dos Beatles, e “Flowers”, de Miley Cyrus, ganhe força com “Feeling Good”, de Nina Simone, e termine com “AmarElo”, de Emicida." },
  { tag: "Ensaio", title: "Saudade: o sentimento que virou som", img: "1496293455970-f8581aae0e3b", alt: "Toca-discos com vinil laranja ao lado de uma janela",
    summary: "Do fado português ao baião nordestino, a saudade aparece em muitas músicas.",
    more: "Ouça Mariza para entender o fado, Luiz Gonzaga em “Asa Branca” para a saudade do sertão e Tracy Chapman em “Fast Car” para a vontade de começar de novo em outro lugar." },
  { tag: "Guia", title: "Música para focar: menos letra, mais clima", img: "1505740420928-5e560c06d30e", alt: "Fones de ouvido pretos sobre um fundo amarelo",
    summary: "Instrumentais ajudam a manter a concentração sem disputar atenção com as palavras.",
    more: "Experimente “Weightless”, de Marconi Union, o piano de Erik Satie e Claude Debussy e o jazz de “Take Five”. Para tarefas mais agitadas, “Strobe”, de deadmau5, mantém o ritmo." }
];

// Perguntas do Daily Check-in. Cada opção adiciona "tags" ao perfil do usuário.
const QUESTIONS = [
  {
    id: "dia",
    label: "Dia",
    question: "Como foi o seu dia?",
    hint: "Escolha a opção que mais combina com hoje.",
    options: [
      { value: "incrivel", title: "Incrível", desc: "Foi um dia bom de verdade", tags: ["euforico", "leve"] },
      { value: "tranquilo", title: "Tranquilo", desc: "Sem grandes emoções", tags: ["calmo", "acolhedor"] },
      { value: "cansativo", title: "Cansativo", desc: "Muita coisa ao mesmo tempo", tags: ["calmo", "acolhedor"] },
      { value: "dificil", title: "Difícil", desc: "Pesado, cheio de desafios", tags: ["melancolico", "intenso"] },
      { value: "confuso", title: "Confuso", desc: "Sentimentos misturados", tags: ["nostalgico", "intenso"] }
    ]
  },
  {
    id: "energia",
    label: "Energia",
    question: "Como está o seu nível de energia?",
    hint: "Isso ajuda a escolher o ritmo das músicas.",
    options: [
      { value: "baixa", title: "Baixa", desc: "Quero algo suave", tags: ["calmo"], energy: 1 },
      { value: "media", title: "Média", desc: "Nem parado, nem acelerado", tags: ["leve"], energy: 2 },
      { value: "alta", title: "Alta", desc: "Estou cheio de energia", tags: ["energetico"], energy: 3 }
    ]
  },
  {
    id: "vontade",
    label: "Agora",
    question: "O que você gostaria de fazer agora?",
    hint: "Pense no que faria você se sentir bem neste momento.",
    options: [
      { value: "relaxar", title: "Relaxar", desc: "Desacelerar e descansar", tags: ["calmo", "acolhedor"] },
      { value: "dancar", title: "Dançar", desc: "Colocar o corpo para mexer", tags: ["euforico", "energetico"] },
      { value: "focar", title: "Focar", desc: "Estudar ou trabalhar", tags: ["foco", "instrumental"] },
      { value: "refletir", title: "Refletir", desc: "Pensar na vida com calma", tags: ["nostalgico", "melancolico"] },
      { value: "movimentar", title: "Me movimentar", desc: "Caminhar, correr, sair de casa", tags: ["energetico", "empoderador"] }
    ]
  },
  {
    id: "experiencia",
    label: "Busca",
    question: "Que tipo de experiência musical você procura?",
    hint: "Última pergunta!",
    options: [
      { value: "conforto", title: "Algo acolhedor", desc: "Músicas que abraçam", tags: ["acolhedor", "leve"] },
      { value: "letras", title: "Letras profundas", desc: "Quero me identificar com as palavras", tags: ["intenso", "nostalgico"] },
      { value: "melodia", title: "Só a melodia", desc: "Instrumentais e atmosferas", tags: ["instrumental", "calmo"] },
      { value: "novo", title: "Algo totalmente novo", desc: "Me surpreenda com sons diferentes", tags: ["experimental"] }
    ]
  }
];

/*
  TEMAS DO RELATO
  - keywords: palavras (sem acento) procuradas no texto.
    Palavras com 4+ letras funcionam como "começo de palavra" (ex.: "termin" encontra "terminei", "terminou").
    Palavras curtas precisam ser exatas (ex.: "ex").
    Expressões com espaço são procuradas inteiras (ex.: "sinto falta").
  - directions: os três caminhos musicais oferecidos para esse tema.
*/
const THEMES = {
  termino: {
    name: "Término",
    phrase: "um término",
    keywords: ["termin", "separ", "ex", "acabou", "coracao partido", "me deixou", "divorc", "traic", "fim do namoro", "fim do relacionamento"],
    directions: [
      { name: "Feel Everything", desc: "Músicas melancólicas e nostálgicas para sentir tudo, sem pressa.", tags: ["melancolico", "nostalgico", "intenso"], color: "linear-gradient(90deg, #6366f1, #1e1b4b)" },
      { name: "Moving Forward", desc: "Superação e recomeços: canções que lembram a sua força.", tags: ["empoderador", "esperancoso", "energetico"], color: "linear-gradient(90deg, #f472b6, #f59e0b)" },
      { name: "Somewhere in Between", desc: "Saudade e esperança convivendo na mesma playlist.", tags: ["nostalgico", "esperancoso", "leve"], color: "linear-gradient(90deg, #8b5cf6, #60a5fa)" }
    ]
  },
  saudade: {
    name: "Saudade",
    phrase: "um momento de saudade",
    keywords: ["saudad", "sinto falta", "sentindo falta", "lembr", "distan", "longe", "memori", "infancia", "nostalg"],
    directions: [
      { name: "Hold the Memories", desc: "Abrace as lembranças com músicas nostálgicas e afetivas.", tags: ["nostalgico", "romantico", "acolhedor"], color: "linear-gradient(90deg, #a78bfa, #7c3aed)" },
      { name: "Bittersweet", desc: "Doce e amargo: saudade com um sorriso no canto da boca.", tags: ["nostalgico", "esperancoso", "leve"], color: "linear-gradient(90deg, #f59e0b, #ec4899)" },
      { name: "Closer Than It Seems", desc: "Canções que aquecem e aproximam, mesmo de longe.", tags: ["acolhedor", "esperancoso", "calmo"], color: "linear-gradient(90deg, #2dd4bf, #2563eb)" }
    ]
  },
  conquista: {
    name: "Conquista",
    phrase: "uma conquista",
    keywords: ["conquist", "consegui", "passei", "aprovad", "formei", "formatura", "promov", "venci", "ganhei", "realizei", "orgulh", "meta"],
    directions: [
      { name: "Celebrate Loud", desc: "Hora de comemorar: músicas eufóricas para dançar.", tags: ["euforico", "energetico", "leve"], color: "linear-gradient(90deg, #f97316, #f472b6)" },
      { name: "Proud & Grateful", desc: "Sinta orgulho do caminho com canções acolhedoras.", tags: ["esperancoso", "acolhedor", "calmo"], color: "linear-gradient(90deg, #facc15, #c2410c)" },
      { name: "Next Level", desc: "Energia empoderadora para o próximo objetivo.", tags: ["empoderador", "energetico", "intenso"], color: "linear-gradient(90deg, #7c3aed, #dc2626)" }
    ]
  },
  recomeco: {
    name: "Novo começo",
    phrase: "um novo começo",
    keywords: ["recomec", "novo comeco", "comecar de novo", "mudanc", "mudei", "nova cidade", "novo emprego", "nova fase", "nova etapa", "comecando"],
    directions: [
      { name: "Fresh Start", desc: "Leveza e esperança para a nova fase.", tags: ["esperancoso", "leve", "acolhedor"], color: "linear-gradient(90deg, #2dd4bf, #60a5fa)" },
      { name: "Brave New World", desc: "Coragem e energia para encarar o desconhecido.", tags: ["empoderador", "energetico", "euforico"], color: "linear-gradient(90deg, #f43f5e, #7c3aed)" },
      { name: "Missing What Was", desc: "Um espaço para a saudade do que ficou para trás.", tags: ["nostalgico", "melancolico", "calmo"], color: "linear-gradient(90deg, #64748b, #6366f1)" }
    ]
  },
  dificuldade: {
    name: "Dificuldade",
    phrase: "um momento difícil",
    keywords: ["dificil", "dificuldade", "problema", "cansad", "esgotad", "perdi", "triste", "sozinh", "chor", "luto", "doente", "demitid", "crise", "pesad"],
    directions: [
      { name: "Let It Out", desc: "Músicas intensas para colocar o peso para fora.", tags: ["intenso", "melancolico"], color: "linear-gradient(90deg, #be185d, #312e81)" },
      { name: "Find Your Strength", desc: "Canções sobre resistir e levantar.", tags: ["empoderador", "esperancoso"], color: "linear-gradient(90deg, #f59e0b, #7c3aed)" },
      { name: "Breathe", desc: "Calma e acolhimento para descansar a mente.", tags: ["calmo", "acolhedor", "instrumental"], color: "linear-gradient(90deg, #93c5fd, #1e40af)" }
    ]
  },
  felicidade: {
    name: "Felicidade",
    phrase: "um momento feliz",
    keywords: ["feliz", "felicidade", "alegr", "otimo", "incrivel", "festa", "comemor", "ferias", "amigos", "sorri", "maravilh"],
    directions: [
      { name: "Dance It Out", desc: "Batidas eufóricas para extravasar a alegria.", tags: ["euforico", "energetico"], color: "linear-gradient(90deg, #fb7185, #f59e0b)" },
      { name: "Golden Hour", desc: "Leveza e luz para curtir o momento.", tags: ["leve", "acolhedor", "esperancoso"], color: "linear-gradient(90deg, #facc15, #f472b6)" },
      { name: "Share the Love", desc: "Canções para dividir com quem você gosta.", tags: ["romantico", "leve"], color: "linear-gradient(90deg, #f472b6, #8b5cf6)" }
    ]
  },
  amor: {
    name: "Amor",
    phrase: "uma paixão",
    keywords: ["apaixon", "amor", "crush", "namorad", "encontro", "beij", "casamento", "paixao", "gostando"],
    directions: [
      { name: "Butterflies", desc: "Frio na barriga em forma de música.", tags: ["romantico", "leve", "euforico"], color: "linear-gradient(90deg, #f9a8d4, #a78bfa)" },
      { name: "Slow Dance", desc: "Romance calmo para ouvir de olhos fechados.", tags: ["romantico", "calmo", "acolhedor"], color: "linear-gradient(90deg, #f472b6, #7e22ce)" },
      { name: "Love Letters", desc: "Letras intensas sobre amar alguém.", tags: ["romantico", "nostalgico", "intenso"], color: "linear-gradient(90deg, #ec4899, #312e81)" }
    ]
  },
  ansiedade: {
    name: "Ansiedade",
    phrase: "um período de ansiedade",
    keywords: ["ansied", "ansios", "nervos", "prova", "estress", "preocup", "medo", "insonia", "pressao", "entrevista"],
    directions: [
      { name: "Slow Down", desc: "Desacelere com músicas calmas e acolhedoras.", tags: ["calmo", "instrumental", "acolhedor"], color: "linear-gradient(90deg, #93c5fd, #6366f1)" },
      { name: "Focus Mode", desc: "Instrumentais para organizar a cabeça.", tags: ["foco", "instrumental", "calmo"], color: "linear-gradient(90deg, #64748b, #2563eb)" },
      { name: "Release the Pressure", desc: "Energia intensa para descarregar a tensão.", tags: ["energetico", "intenso", "empoderador"], color: "linear-gradient(90deg, #dc2626, #7c3aed)" }
    ]
  }
};

// Direções usadas quando nenhum tema é encontrado no relato
// (as tags de "Stay in the Mood" vêm das respostas do questionário)
const DEFAULT_DIRECTIONS = [
  { name: "Stay in the Mood", desc: "Músicas que acompanham exatamente o que você sente agora.", tags: [], color: "linear-gradient(90deg, #8b5cf6, #60a5fa)" },
  { name: "Shift the Mood", desc: "Uma virada: sons leves e esperançosos para mudar o clima.", tags: ["esperancoso", "leve", "euforico"], color: "linear-gradient(90deg, #f59e0b, #f472b6)" },
  { name: "Into the Unknown", desc: "Gêneros e sonoridades fora da sua zona de conforto.", tags: ["experimental", "instrumental", "intenso"], color: "linear-gradient(90deg, #0ea5e9, #be185d)" }
];


/* ---------- 3. NAVEGAÇÃO ENTRE PÁGINAS ---------- */
// O site tem uma única página HTML. Cada "página" é uma <section class="page">
// e mostramos apenas a que corresponde ao endereço (#inicio, #checkin...).

const PAGES = ["inicio", "checkin", "descobrir", "login", "contato"];

function showPage(pageId, moveFocus) {
  PAGES.forEach(function (id) {
    $(id).hidden = id !== pageId;
  });

  // Marca o link ativo no menu
  document.querySelectorAll(".nav-link").forEach(function (link) {
    if (link.getAttribute("href") === "#" + pageId) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  closeMenu();
  window.scrollTo(0, 0);

  // Leva o foco para o título da página (ajuda quem usa teclado ou leitor de tela)
  if (moveFocus) {
    const title = $(pageId).querySelector("h1");
    if (title) title.focus({ preventScroll: true });
  }
}

function handleHashChange() {
  const pageId = location.hash.replace("#", "");
  // Só troca de página se o endereço for uma das páginas (o link "Pular para o conteúdo" usa #conteudo)
  if (PAGES.includes(pageId)) {
    showPage(pageId, true);
  }
}

window.addEventListener("hashchange", handleHashChange);


/* ---------- 4. MENU MOBILE ---------- */
const menuToggle = $("menu-toggle");
const mainNav = $("main-nav");

function closeMenu() {
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Abrir menu");
}

menuToggle.addEventListener("click", function () {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  menuToggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
});

// Fecha o menu com a tecla Esc
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && mainNav.classList.contains("open")) {
    closeMenu();
    menuToggle.focus();
  }
});


/* ---------- 5. TEMA CLARO/ESCURO ---------- */
const themeToggle = $("theme-toggle");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  // O texto do botão descreve a ação que ele vai fazer
  themeToggle.setAttribute("aria-label", theme === "dark" ? "Ativar modo claro" : "Ativar modo escuro");
  themeToggle.setAttribute("title", theme === "dark" ? "Modo claro" : "Modo escuro");
}

themeToggle.addEventListener("click", function () {
  const current = document.documentElement.getAttribute("data-theme");
  const newTheme = current === "dark" ? "light" : "dark";
  applyTheme(newTheme);
  storageSet("feels-theme", newTheme); // guarda a preferência
});


/* ---------- 6. TAMANHO DA FONTE ---------- */
const FONT_SIZES = [87.5, 100, 112.5, 125, 137.5]; // em porcentagem
let fontIndex = 1; // começa em 100%

function applyFontSize() {
  document.documentElement.style.fontSize = FONT_SIZES[fontIndex] + "%";
  $("font-decrease").disabled = fontIndex === 0;
  $("font-increase").disabled = fontIndex === FONT_SIZES.length - 1;
  storageSet("feels-font", String(fontIndex));
}

$("font-increase").addEventListener("click", function () {
  if (fontIndex < FONT_SIZES.length - 1) {
    fontIndex++;
    applyFontSize();
  }
});

$("font-decrease").addEventListener("click", function () {
  if (fontIndex > 0) {
    fontIndex--;
    applyFontSize();
  }
});

$("font-reset").addEventListener("click", function () {
  fontIndex = 1;
  applyFontSize();
});


/* ---------- 7. CARROSSEL ---------- */
let slideIndex = 0;
let carouselTimer = null;
let carouselPausedByUser = false;
const carousel = $("carousel");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function renderCarousel() {
  let slidesHTML = "";
  let dotsHTML = "";

  SLIDES.forEach(function (slide, i) {
    slidesHTML +=
      '<li class="carousel-slide" aria-roledescription="slide" aria-label="' + (i + 1) + " de " + SLIDES.length + '">' +
        '<img src="' + photo(slide.img, 1400) + '" alt="' + escapeHTML(slide.alt) + '"' + (i > 0 ? ' loading="lazy"' : "") + ">" +
        '<div class="carousel-caption"><h3>' + slide.title + "</h3><p>" + slide.text + "</p></div>" +
      "</li>";
    dotsHTML += '<button type="button" class="carousel-dot" data-index="' + i + '" aria-label="Ir para o slide ' + (i + 1) + '"></button>';
  });

  $("carousel-track").innerHTML = slidesHTML;
  $("carousel-dots").innerHTML = dotsHTML;

  // Clique nos pontinhos
  document.querySelectorAll(".carousel-dot").forEach(function (dot) {
    dot.addEventListener("click", function () {
      goToSlide(Number(dot.dataset.index));
    });
  });

  goToSlide(0);
}

function goToSlide(index) {
  // Volta ao início depois do último slide (e vice-versa)
  if (index < 0) index = SLIDES.length - 1;
  if (index >= SLIDES.length) index = 0;
  slideIndex = index;

  $("carousel-track").style.transform = "translateX(-" + slideIndex * 100 + "%)";

  document.querySelectorAll(".carousel-slide").forEach(function (slide, i) {
    slide.setAttribute("aria-hidden", i === slideIndex ? "false" : "true");
  });
  document.querySelectorAll(".carousel-dot").forEach(function (dot, i) {
    if (i === slideIndex) {
      dot.setAttribute("aria-current", "true");
    } else {
      dot.removeAttribute("aria-current");
    }
  });
}

function startCarousel() {
  stopCarousel();
  // Não troca sozinho se o usuário pausou ou prefere menos movimento
  if (carouselPausedByUser || reduceMotion) return;
  carouselTimer = setInterval(function () {
    goToSlide(slideIndex + 1);
  }, 6000);
}

function stopCarousel() {
  clearInterval(carouselTimer);
}

$("carousel-prev").addEventListener("click", function () {
  goToSlide(slideIndex - 1);
});

$("carousel-next").addEventListener("click", function () {
  goToSlide(slideIndex + 1);
});

$("carousel-pause").addEventListener("click", function () {
  carouselPausedByUser = !carouselPausedByUser;
  carousel.classList.toggle("paused", carouselPausedByUser);
  this.setAttribute("aria-label", carouselPausedByUser ? "Retomar troca automática" : "Pausar troca automática");
  if (carouselPausedByUser) {
    stopCarousel();
  } else {
    startCarousel();
  }
});

// Setas do teclado quando o foco está dentro do carrossel
carousel.addEventListener("keydown", function (event) {
  if (event.key === "ArrowLeft") goToSlide(slideIndex - 1);
  if (event.key === "ArrowRight") goToSlide(slideIndex + 1);
});

// Pausa enquanto o mouse ou o foco estão sobre o carrossel
carousel.addEventListener("mouseenter", stopCarousel);
carousel.addEventListener("mouseleave", startCarousel);
carousel.addEventListener("focusin", stopCarousel);
carousel.addEventListener("focusout", startCarousel);


/* ---------- 8. HOME ---------- */

// Procura uma música do catálogo pelo nome do artista
function findByArtist(name) {
  return CATALOG.find(function (song) {
    return song.artist === name;
  });
}

// HTML de um card de artista (usado na Home e no Discover)
// "photo" é opcional: quando existe, a foto fica por cima do círculo com as iniciais.
// Se a foto der erro (onerror), ela é removida e as iniciais voltam a aparecer.
function artistCardHTML(song, photo) {
  let photoHTML = "";
  if (photo) {
    photoHTML = '<img class="avatar-photo" src="' + photo.src + '" alt="' + escapeHTML(photo.alt) + '"' +
      ' title="Foto: ' + escapeHTML(photo.credit) + '" style="object-position: ' + photo.position + '"' +
      ' loading="lazy" onerror="this.remove()">';
  }

  return '<button type="button" class="artist-card" data-artist="' + escapeHTML(song.artist) + '">' +
      '<span class="avatar" style="background: linear-gradient(135deg, ' + song.colors[0] + ', ' + song.colors[1] + ')">' +
        '<span aria-hidden="true">' + escapeHTML(initials(song.artist)) + "</span>" +
        photoHTML +
      "</span>" +
      "<h3>" + escapeHTML(song.artist) + "</h3>" +
      "<p>" + escapeHTML(song.genre) + " · " + escapeHTML(song.origin) + "</p>" +
    "</button>";
}

// HTML de um card de álbum/lançamento
function albumCardHTML(album, extra) {
  return '<article class="album-card">' +
      coverHTML(album, "Capa ilustrativa de " + album.title + ", de " + album.artist) +
      "<h3>" + escapeHTML(album.title) + "</h3>" +
      "<p>" + escapeHTML(album.artist) + "</p>" +
      '<p class="album-date">' + escapeHTML(extra) + "</p>" +
    "</article>";
}

// Ao clicar em um artista, abre o Discover já filtrado por ele
function setupArtistButtons(container) {
  container.querySelectorAll(".artist-card").forEach(function (button) {
    button.addEventListener("click", function () {
      $("search-input").value = button.dataset.artist;
      activeFamily = "Todos";
      renderGenreFilter();
      filterDiscover();
      if (location.hash === "#descobrir") {
        $("search-input").focus();
      } else {
        location.hash = "descobrir";
      }
    });
  });
}

function renderHome() {
  // Playlists
  let playlistsHTML = "";
  PLAYLISTS.forEach(function (playlist, i) {
    const total = getPlaylistSongs(playlist).length;
    playlistsHTML +=
      '<button type="button" class="playlist-card" data-index="' + i + '">' +
        '<img src="' + photo(playlist.img, 700) + '" alt="' + escapeHTML(playlist.alt) + '" loading="lazy">' +
        '<span class="playlist-info">' +
          '<span class="playlist-badge">' + total + " faixas</span>" +
          "<h3>" + playlist.title + "</h3>" +
          "<p>" + playlist.desc + "</p>" +
        "</span>" +
      "</button>";
  });
  $("playlist-grid").innerHTML = playlistsHTML;

  document.querySelectorAll(".playlist-card").forEach(function (card) {
    card.addEventListener("click", function () {
      openPlaylist(Number(card.dataset.index));
    });
  });

  // Artistas recomendados
  let artistsHTML = "";
  FEATURED_ARTISTS.forEach(function (name) {
    artistsHTML += artistCardHTML(findByArtist(name), ARTIST_PHOTOS[name]); // com foto real
  });
  $("home-artists").innerHTML = artistsHTML;
  setupArtistButtons($("home-artists"));

  // Lançamentos
  let releasesHTML = "";
  RELEASES.forEach(function (release) {
    releasesHTML += albumCardHTML(release, release.type + " · " + release.date);
  });
  $("home-releases").innerHTML = releasesHTML;
  // Capas reais (iTunes), pesquisadas quando os cards aparecem na tela
  loadCoversWhenVisible(document.querySelectorAll("#home-releases .album-card"), RELEASES, loadAlbumCover);
}


/* ---------- 9. MODAL DE PLAYLIST ---------- */
const playlistDialog = $("playlist-dialog");

function getPlaylistSongs(playlist) {
  return CATALOG.filter(function (song) {
    return song.tags.includes(playlist.tag);
  }).slice(0, 8);
}

function openPlaylist(index) {
  const playlist = PLAYLISTS[index];
  $("dialog-title").textContent = playlist.title;
  $("dialog-desc").textContent = playlist.desc;
  $("dialog-img").src = photo(playlist.img, 200);
  $("dialog-img").alt = playlist.alt;

  let listHTML = "";
  getPlaylistSongs(playlist).forEach(function (song) {
    listHTML +=
      "<li>" +
        coverHTML(song, "Capa ilustrativa de " + song.title) +
        '<div><h3 class="dialog-track">' + escapeHTML(song.title) + "</h3>" +
        "<p>" + escapeHTML(song.artist) + " · " + escapeHTML(song.genre) + "</p></div>" +
      "</li>";
  });
  $("dialog-list").innerHTML = listHTML;

  playlistDialog.showModal(); // o <dialog> já prende o foco e fecha com Esc
}

$("dialog-close").addEventListener("click", function () {
  playlistDialog.close();
});

// Fecha ao clicar fora da caixa (no fundo escurecido)
playlistDialog.addEventListener("click", function (event) {
  if (event.target === playlistDialog) {
    playlistDialog.close();
  }
});


/* ---------- 10. DAILY CHECK-IN (QUESTIONÁRIO) ---------- */
const STAGES = ["quiz", "story", "direction", "soundtrack"];
let currentQuestion = 0;
let answers = {};          // respostas escolhidas: { dia: {...}, energia: {...}, ... }
let storyThemes = [];      // temas encontrados no relato
let storySkipped = false;
let selectedDirection = null;

// Mostra uma etapa da jornada e atualiza o indicador de etapas
// (moveFocus = false é usado só ao carregar o site, para não rolar a página)
function showStage(stageName, moveFocus) {
  STAGES.forEach(function (name) {
    $("stage-" + name).hidden = name !== stageName;
  });

  const currentPosition = STAGES.indexOf(stageName);
  document.querySelectorAll("#stepper li").forEach(function (item, i) {
    item.classList.toggle("done", i < currentPosition);
    if (i === currentPosition) {
      item.setAttribute("aria-current", "step");
    } else {
      item.removeAttribute("aria-current");
    }
  });

  if (moveFocus === false) return;

  // Rola até o topo da etapa e move o foco para o título dela
  $("stepper").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  const focusTarget = $("stage-" + stageName).querySelector(".stage-title, .quiz-fieldset");
  if (focusTarget) {
    focusTarget.setAttribute("tabindex", "-1");
    focusTarget.focus({ preventScroll: true });
  }
}

function renderQuestion() {
  const q = QUESTIONS[currentQuestion];
  let html = '<fieldset class="quiz-fieldset" tabindex="-1">' +
    "<legend>" + q.question + "</legend>" +
    '<p class="quiz-hint">' + q.hint + "</p>" +
    '<div class="option-grid">';

  q.options.forEach(function (option) {
    const inputId = "q-" + q.id + "-" + option.value;
    const isChecked = answers[q.id] && answers[q.id].value === option.value;
    html +=
      '<div class="option">' +
        '<input type="radio" name="' + q.id + '" id="' + inputId + '" value="' + option.value + '"' + (isChecked ? " checked" : "") + ">" +
        '<label for="' + inputId + '">' +
          '<span class="option-title">' + option.title + "</span>" +
          '<span class="option-desc">' + option.desc + "</span>" +
        "</label>" +
      "</div>";
  });

  html += "</div></fieldset>";
  $("quiz-question").innerHTML = html;

  // Atualiza progresso e botões
  $("quiz-counter").textContent = "Pergunta " + (currentQuestion + 1) + " de " + QUESTIONS.length;
  $("quiz-progress-fill").style.width = ((currentQuestion + 1) / QUESTIONS.length) * 100 + "%";
  $("quiz-back").disabled = currentQuestion === 0;
  $("quiz-next").textContent = currentQuestion === QUESTIONS.length - 1 ? "Continuar →" : "Próxima →";
  $("quiz-error").textContent = "";
}

// Avançar (o botão "Próxima" é do tipo submit, então Enter também funciona)
$("quiz-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const q = QUESTIONS[currentQuestion];
  const checked = document.querySelector('input[name="' + q.id + '"]:checked');

  if (!checked) {
    $("quiz-error").textContent = "Escolha uma opção para continuar.";
    return;
  }

  // Guarda a opção escolhida
  answers[q.id] = q.options.find(function (option) {
    return option.value === checked.value;
  });

  if (currentQuestion < QUESTIONS.length - 1) {
    currentQuestion++;
    renderQuestion();
    document.querySelector(".quiz-fieldset").focus();
  } else {
    showStage("story");
  }
});

// Voltar uma pergunta
$("quiz-back").addEventListener("click", function () {
  if (currentQuestion > 0) {
    currentQuestion--;
    renderQuestion();
    document.querySelector(".quiz-fieldset").focus();
  }
});

// Ao escolher uma opção, apaga a mensagem de erro
$("quiz-question").addEventListener("change", function () {
  $("quiz-error").textContent = "";
});

// Junta todas as tags das respostas do questionário
function getQuizTags() {
  let tags = [];
  QUESTIONS.forEach(function (q) {
    if (answers[q.id]) {
      tags = tags.concat(answers[q.id].tags);
    }
  });
  return tags;
}

// As 3 tags que mais aparecem nas respostas (usadas em "Stay in the Mood")
function getTopQuizTags() {
  const count = {};
  getQuizTags().forEach(function (tag) {
    count[tag] = (count[tag] || 0) + 1;
  });
  return Object.keys(count).sort(function (a, b) {
    return count[b] - count[a];
  }).slice(0, 3);
}


/* ---------- 11. TELL YOUR STORY (ANÁLISE DO RELATO) ---------- */
const storyText = $("story-text");

// Procura as palavras-chave de cada tema dentro do relato
function analyzeStory(text) {
  const cleanText = " " + normalizeText(text).replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ") + " ";
  const originalWords = text.split(/\s+/);
  const results = [];

  for (const key in THEMES) {
    const found = [];

    THEMES[key].keywords.forEach(function (keyword) {
      if (keyword.includes(" ")) {
        // Expressão com mais de uma palavra: procura a expressão inteira
        if (cleanText.includes(" " + keyword + " ") && !found.includes(keyword)) {
          found.push(keyword);
        }
      } else {
        // Palavra única: compara com cada palavra do texto
        originalWords.forEach(function (word) {
          const cleanWord = word.replace(/[^\p{L}\p{N}]/gu, "");   // tira pontuação
          const normalized = normalizeText(cleanWord);
          const matches = keyword.length >= 4 ? normalized.startsWith(keyword) : normalized === keyword;
          if (matches && cleanWord && !found.includes(cleanWord.toLowerCase())) {
            found.push(cleanWord.toLowerCase());
          }
        });
      }
    });

    if (found.length > 0) {
      results.push({ theme: key, count: found.length, words: found });
    }
  }

  // O tema com mais palavras encontradas fica em primeiro
  results.sort(function (a, b) {
    return b.count - a.count;
  });
  return results;
}

// Contador de caracteres
storyText.addEventListener("input", function () {
  $("story-count").textContent = storyText.value.length + " / 1200";
  $("story-error").textContent = "";
});

// Botões de exemplo preenchem o campo de texto
document.querySelectorAll("#story-examples .chip").forEach(function (chip) {
  chip.addEventListener("click", function () {
    storyText.value = chip.dataset.example;
    storyText.dispatchEvent(new Event("input"));
    storyText.focus();
  });
});

// Carrega o relato salvo (só existe se o usuário deu consentimento antes)
function loadSavedStory() {
  const saved = storageGet("feels-story");
  if (saved) {
    storyText.value = saved;
    $("story-consent").checked = true;
    $("story-clear-saved").hidden = false;
    $("story-count").textContent = saved.length + " / 1200";
  }
}

$("story-clear-saved").addEventListener("click", function () {
  storageRemove("feels-story");
  storyText.value = "";
  $("story-consent").checked = false;
  this.hidden = true;
  $("story-count").textContent = "0 / 1200";
  $("story-help").textContent = "Relato salvo apagado deste navegador.";
});

$("story-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const text = storyText.value.trim();

  if (text.length < 15) {
    $("story-error").textContent = "Escreva pelo menos 15 caracteres, ou clique em “Pular etapa”.";
    storyText.focus();
    return;
  }

  // Só salva o relato se o usuário marcou a caixa de consentimento
  if ($("story-consent").checked) {
    storageSet("feels-story", text);
    $("story-clear-saved").hidden = false;
  } else {
    storageRemove("feels-story");
    $("story-clear-saved").hidden = true;
  }

  storyThemes = analyzeStory(text);
  storySkipped = false;
  renderDirections();
  showStage("direction");
});

$("story-skip").addEventListener("click", function () {
  storyThemes = [];
  storySkipped = true;
  renderDirections();
  showStage("direction");
});

$("story-back").addEventListener("click", function () {
  showStage("quiz");
});


/* ---------- 12. CHOOSE YOUR DIRECTION ---------- */

// Devolve as 3 direções: do tema principal do relato ou as direções padrão
function getDirections() {
  if (storyThemes.length > 0) {
    return THEMES[storyThemes[0].theme].directions;
  }
  // "Stay in the Mood" usa as tags mais frequentes do questionário
  DEFAULT_DIRECTIONS[0].tags = getTopQuizTags();
  return DEFAULT_DIRECTIONS;
}

function renderDirections() {
  // Resumo da análise do relato
  let summary = "";
  if (storySkipped) {
    summary = "<p>Você pulou o relato, então vamos usar as respostas do seu check-in.</p>";
  } else if (storyThemes.length === 0) {
    summary = "<p>Não encontramos um tema específico no seu relato, então vamos usar as respostas do seu check-in.</p>";
  } else {
    let themeItems = "";
    let words = [];
    storyThemes.forEach(function (result) {
      themeItems += "<li>" + THEMES[result.theme].name + "</li>";
      words = words.concat(result.words);
    });
    let wordItems = "";
    words.slice(0, 8).forEach(function (word) {
      wordItems += "<li>" + escapeHTML(word) + "</li>";
    });
    summary =
      "<p><strong>Identificamos no seu relato:</strong></p>" +
      '<ul class="tag-list strong">' + themeItems + "</ul>" +
      '<p style="margin-top:12px"><strong>Palavras-chave encontradas:</strong></p>' +
      '<ul class="tag-list">' + wordItems + "</ul>";
  }
  $("analysis-summary").innerHTML = summary;

  // Cards de direção
  const directions = getDirections();
  let html = "";
  directions.forEach(function (direction, i) {
    let tagItems = "";
    direction.tags.forEach(function (tag) {
      tagItems += "<li>" + TAG_LABELS[tag] + "</li>";
    });
    html +=
      '<button type="button" class="direction-card" data-index="' + i + '" style="--card-color: ' + direction.color + '">' +
        "<h3>" + direction.name + "</h3>" +
        "<p>" + direction.desc + "</p>" +
        '<ul class="tag-list">' + tagItems + "</ul>" +
        '<span class="go" aria-hidden="true">Escolher esta direção →</span>' +
      "</button>";
  });
  $("direction-grid").innerHTML = html;

  document.querySelectorAll(".direction-card").forEach(function (card) {
    card.addEventListener("click", function () {
      selectedDirection = directions[Number(card.dataset.index)];
      renderSoundtrack();
      showStage("soundtrack");
    });
  });
}

$("direction-back").addEventListener("click", function () {
  showStage("story");
});


/* ---------- 13. YOUR SOUNDTRACK ---------- */

/*
  Pontuação de cada música:
  +3 para cada característica igual à da direção escolhida
  +1 para cada característica igual às respostas do questionário
  -1 para cada nível de diferença de energia
*/
function scoreSong(song, directionTags, quizTags, energy) {
  let score = 0;
  song.tags.forEach(function (tag) {
    if (directionTags.includes(tag)) score += 3;
    if (quizTags.includes(tag)) score += 1;
  });
  score -= Math.abs(song.energy - energy);
  return score;
}

// Explica por que a música foi recomendada
function makeReason(song, direction, quizTags) {
  const directionMatches = song.tags.filter(function (tag) {
    return direction.tags.includes(tag);
  });
  const quizMatches = song.tags.filter(function (tag) {
    return quizTags.includes(tag) && !direction.tags.includes(tag);
  });

  let reason = "";
  if (directionMatches.length > 0) {
    reason = "Combina com a direção “" + direction.name + "” por ser " + joinList(directionMatches.map(function (t) { return TAG_LABELS[t]; })) + ".";
  } else {
    reason = "Uma aposta de descoberta para ampliar o seu repertório dentro de “" + direction.name + "”.";
  }
  if (quizMatches.length > 0) {
    reason += " Também conversa com o seu check-in: " + joinList(quizMatches.map(function (t) { return TAG_LABELS[t]; })) + ".";
  }
  if (storyThemes.length > 0) {
    reason += " Escolhida pensando em quem está vivendo " + THEMES[storyThemes[0].theme].phrase + ".";
  }
  return reason;
}

function renderSoundtrack() {
  const direction = selectedDirection;
  const quizTags = getQuizTags();
  const energy = answers.energia ? answers.energia.energy : 2;

  // 1) Calcula a pontuação de todas as músicas
  const ranked = CATALOG.map(function (song) {
    return { song: song, score: scoreSong(song, direction.tags, quizTags, energy) };
  });

  // 2) Ordena da maior para a menor pontuação
  ranked.sort(function (a, b) {
    return b.score - a.score;
  });

  // 3) Escolhe 8 músicas, no máximo 2 do mesmo grupo de gênero (para valorizar a descoberta)
  const chosen = [];
  const familyCount = {};
  ranked.forEach(function (item) {
    const family = item.song.family;
    if (chosen.length < 8 && (familyCount[family] || 0) < 2) {
      chosen.push(item.song);
      familyCount[family] = (familyCount[family] || 0) + 1;
    }
  });

  // Cabeçalho da trilha
  const genres = [];
  chosen.forEach(function (song) {
    if (!genres.includes(song.genre)) genres.push(song.genre);
  });
  $("soundtrack-title").innerHTML = "Sua trilha: <em>" + direction.name + "</em>";
  $("soundtrack-desc").textContent = direction.desc + " São " + chosen.length + " músicas de " + genres.length + " gêneros diferentes.";

  // Resumo do perfil (respostas + tema)
  let profileHTML = "";
  QUESTIONS.forEach(function (q) {
    if (answers[q.id]) {
      profileHTML += "<li><strong>" + q.label + ":</strong>" + answers[q.id].title + "</li>";
    }
  });
  if (storyThemes.length > 0) {
    profileHTML += "<li><strong>Relato:</strong>" + THEMES[storyThemes[0].theme].name + "</li>";
  }
  $("profile-list").innerHTML = profileHTML;

  // Cards das músicas
  let html = "";
  chosen.forEach(function (song) {
    let tagItems = "";
    song.tags.forEach(function (tag) {
      tagItems += "<li>" + TAG_LABELS[tag] + "</li>";
    });
    html +=
      "<li>" +
        '<article class="song-card">' +
          // A capa começa com o gradiente; a capa real é colocada por cima quando carregar
          '<figure class="song-cover">' +
            coverHTML(song, "Capa ilustrativa da música " + song.title + ", de " + song.artist) +
            '<figcaption class="cover-caption" hidden></figcaption>' +
          "</figure>" +
          "<div>" +
            '<p class="song-meta">' + escapeHTML(song.genre) + " · " + escapeHTML(song.origin) + "</p>" +
            "<h3>" + escapeHTML(song.title) + "</h3>" +
            '<p class="song-artist">' + escapeHTML(song.artist) + "</p>" +
            '<p class="song-reason"><strong>Por que essa música?</strong> ' + makeReason(song, direction, quizTags) + "</p>" +
            '<dl class="song-traits">' +
              "<div><dt>Letra</dt><dd>" + song.lyrics + "</dd></div>" +
              "<div><dt>Melodia</dt><dd>" + song.melody + "</dd></div>" +
              "<div><dt>Atmosfera</dt><dd>" + song.mood + "</dd></div>" +
            "</dl>" +
            '<ul class="tag-list">' + tagItems + "</ul>" +
            // Botão "Ouvir música": abre a busca no YouTube em uma nova aba
            '<a class="btn btn-primary btn-listen" href="' + youtubeSearchLink(song) + '" target="_blank" rel="noopener noreferrer"' +
              ' aria-label="Ouvir música: ' + escapeHTML(song.title) + ", de " + escapeHTML(song.artist) + ', no YouTube (abre em nova aba)">' +
              '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>' +
              "Ouvir música" +
            "</a>" +
          "</div>" +
        "</article>" +
      "</li>";
  });
  $("soundtrack-list").innerHTML = html;

  // Depois de mostrar os cards, busca a capa real de cada música
  const figures = document.querySelectorAll("#soundtrack-list .song-cover");
  chosen.forEach(function (song, i) {
    loadRealCover(song, figures[i]);
  });
}


/* ---------- 13.1 CAPAS REAIS (API DO ITUNES) ---------- */
/*
  Como funciona:
  1. Pesquisamos "música + artista" na API pública do iTunes Search.
  2. Escolhemos o resultado com o MESMO título e o MESMO artista
     (se nada bater, não usamos nenhuma capa: nada de imagem errada).
  3. Trocamos a imagem de 100x100 pela versão de 600x600 (boa resolução).
  4. Se não encontrar ou der erro, o card continua com a capa em gradiente.

  Por que JSONP e não fetch()?
  Ao abrir o index.html direto do computador (file://), o navegador bloqueia o fetch()
  para o iTunes (regra de segurança chamada CORS). A API do iTunes aceita o parâmetro
  "callback": ela devolve o resultado dentro de uma chamada de função, carregada com
  uma tag <script>. Assim funciona tanto no computador quanto em um servidor.
*/

// Palavras que indicam versões alternativas (ao vivo, remix...). Preferimos a original.
const ALTERNATE_VERSION_WORDS = ["live", "vivo", "remix", "mix", "version", "versao", "edit", "karaoke", "instrumental", "acustico", "acoustic"];

// Capas já encontradas ficam guardadas para não pesquisar a mesma música de novo
let coverCache = {};
try {
  coverCache = JSON.parse(storageGet("feels-covers-v2")) || {};
} catch (erro) {
  coverCache = {};
}

let itunesRequestNumber = 0;

// Deixa o texto simples para comparar: "Mas, Que Nada!" -> "mas que nada"
function simplifyText(text) {
  return normalizeText(text).replace(/[^a-z0-9]/g, " ").replace(/\s+/g, " ").trim();
}

// Faz a pesquisa no iTunes usando JSONP e chama onResult(dados) no final.
// Se der erro ou demorar mais de 8 segundos, chama onResult(null).
// country (opcional): loja do iTunes onde pesquisar ("US" se não for informado).
function searchItunes(term, onResult, country) {
  itunesRequestNumber++;
  const callbackName = "feelsItunesCallback" + itunesRequestNumber;
  const script = document.createElement("script");
  let finished = false;

  function finish(data) {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    window[callbackName] = function () {}; // ignora respostas que cheguem atrasadas
    script.remove();
    onResult(data);
  }

  const timer = setTimeout(function () {
    finish(null);
  }, 8000);

  window[callbackName] = finish;          // o iTunes vai chamar esta função
  script.onerror = function () {
    finish(null);
  };
  script.src = "https://itunes.apple.com/search?term=" + encodeURIComponent(term) +
    "&entity=song&limit=25&country=" + (country || "US") + "&callback=" + callbackName;
  document.body.appendChild(script);
}

/*
  Escolhe o melhor resultado da pesquisa.
  Obrigatório: o título e o artista precisam bater.
  Pontos extras: artista exatamente igual (+2), versão original, sem "live", "remix"... (+2)
  e, quando a música tem "coverAlbum", o álbum original em vez de uma coletânea (+4)
*/
function chooseBestResult(results, song) {
  const artistName = song.coverArtist || song.artist;
  const title = simplifyText(song.title);
  const fullArtist = simplifyText(artistName);
  const mainArtist = simplifyText(artistName.split(" & ")[0]); // "Marvin Gaye & Tammi Terrell" -> "marvin gaye"
  let best = null;
  let bestPoints = 0;

  results.forEach(function (result) {
    const resultTitle = simplifyText(result.trackName || "");
    const resultArtist = simplifyText(result.artistName || "");

    if (!resultTitle.startsWith(title) || !resultArtist.startsWith(mainArtist) || !result.artworkUrl100) {
      return; // não é a mesma música: descarta
    }

    let points = 1;
    if (resultArtist === fullArtist) points += 2;

    const words = simplifyText(result.trackName + " " + result.collectionName).split(" ");
    const isAlternateVersion = ALTERNATE_VERSION_WORDS.some(function (word) {
      return words.includes(word);
    });
    if (!isAlternateVersion) points += 2;

    if (song.coverAlbum && simplifyText(result.collectionName || "") === simplifyText(song.coverAlbum)) points += 4;

    if (points > bestPoints) {
      best = result;
      bestPoints = points;
    }
  });

  return best;
}

/*
  Mesma ideia, para os cards de álbum: pesquisamos "álbum + artista" e escolhemos uma faixa
  que pertença a esse álbum (a capa da faixa é a capa do álbum).
  Obrigatório: o nome do álbum e o artista precisam bater.
  Pontos extras: nome exatamente igual, sem "Deluxe" etc. (+2), artista exatamente igual (+1)
  e versão original, sem "live", "remix"... (+2)
*/
function chooseAlbumResult(results, album) {
  const title = simplifyText(album.title);
  const fullArtist = simplifyText(album.artist);
  const mainArtist = simplifyText(album.artist.split(" & ")[0]);
  let best = null;
  let bestPoints = 0;

  results.forEach(function (result) {
    const resultAlbum = simplifyText((result.collectionName || "").replace(/ - (Single|EP)$/, ""));
    const resultArtist = simplifyText(result.artistName || "");

    if (!resultAlbum.startsWith(title) || !resultArtist.startsWith(mainArtist) || !result.artworkUrl100) {
      return; // não é o mesmo álbum: descarta
    }

    let points = 1;
    if (resultAlbum === title) points += 2;
    if (resultArtist === fullArtist) points += 1;

    const isAlternateVersion = ALTERNATE_VERSION_WORDS.some(function (word) {
      return resultAlbum.split(" ").includes(word);
    });
    if (!isAlternateVersion) points += 2;

    if (points > bestPoints) {
      best = result;
      bestPoints = points;
    }
  });

  return best;
}

// Monta os dados da capa a partir do resultado escolhido no iTunes
function makeCover(result) {
  // Separa o tipo ("Álbum", "Single" ou "EP") do nome do álbum
  let album = result.collectionName;
  let type = "Álbum";
  if (album.endsWith(" - Single")) {
    type = "Single";
    album = album.replace(" - Single", "");
  } else if (album.endsWith(" - EP")) {
    type = "EP";
    album = album.replace(" - EP", "");
  }

  return {
    url: result.artworkUrl100.replace("100x100bb", "600x600bb"), // versão em alta resolução
    album: album,
    type: type,
    artist: result.artistName
  };
}

// Coloca a capa real dentro do card (ou mantém o gradiente se não houver capa).
// "figure" é o elemento que contém a .cover: a figura do Daily Check-in, um item da lista ou um card de álbum.
function showRealCover(figure, cover) {
  figure.classList.remove("loading");
  if (!cover) return; // sem capa: o gradiente continua

  const box = figure.querySelector(".cover");
  const img = document.createElement("img");
  const typeName = cover.type === "EP" ? "EP" : cover.type.toLowerCase(); // "EP" continua em maiúsculas
  img.alt = "Capa do " + typeName + " " + cover.album + ", de " + cover.artist; // ex.: "Capa do álbum 21, de Adele"
  img.width = 600;
  img.height = 600;
  img.loading = "lazy";

  // Só mostra a imagem quando ela terminar de carregar
  img.onload = function () {
    box.classList.add("has-art");
    box.removeAttribute("role");         // agora quem descreve a capa é o alt da imagem
    box.removeAttribute("aria-label");
    const caption = figure.querySelector(".cover-caption");
    if (caption) {                       // só os cards do Daily Check-in têm legenda
      caption.textContent = cover.type + ": " + cover.album;
      caption.hidden = false;
    }
  };
  img.onerror = function () {
    img.remove(); // imagem quebrada: volta para o gradiente
  };

  img.src = cover.url;
  box.appendChild(img);
}

// Pesquisas em andamento: se o mesmo card for desenhado de novo enquanto a pesquisa acontece
// (por exemplo, ao digitar na busca do Discover), esperamos a resposta em vez de pesquisar de novo.
const pendingCovers = {};

// Procura uma capa: primeiro na memória (coverCache), depois no iTunes.
// choose(resultados) escolhe o resultado certo; done(capa ou null) recebe a resposta.
function findCover(key, term, country, choose, done) {
  if (coverCache[key] !== undefined) {
    done(coverCache[key]); // já pesquisada antes
    return;
  }
  if (pendingCovers[key]) {
    pendingCovers[key].push(done);
    return;
  }
  pendingCovers[key] = [done];

  searchItunes(term, function (data) {
    let cover = null;
    if (data !== null) {
      const best = choose(data.results || []);
      if (best) cover = makeCover(best);
      coverCache[key] = cover; // guarda também quando não encontrou (null)
      storageSet("feels-covers-v2", JSON.stringify(coverCache));
    }
    // Se data for null (erro de conexão), não guarda: tenta de novo da próxima vez

    const callbacks = pendingCovers[key];
    delete pendingCovers[key];
    callbacks.forEach(function (callback) {
      callback(cover);
    });
  }, country);
}

// Capa de uma música (Daily Check-in e lista de músicas do Discover)
function loadRealCover(song, figure) {
  if (song.findCover === false) return;

  const key = song.title + " - " + song.artist;
  if (coverCache[key] === undefined) figure.classList.add("loading");
  const searchTerm = song.title + " " + (song.coverArtist || song.artist.split(" & ")[0]);

  findCover(key, searchTerm, song.coverCountry, function (results) {
    return chooseBestResult(results, song);
  }, function (cover) {
    showRealCover(figure, cover);
  });
}

// Capa de um álbum (Lançamentos em destaque, Álbuns em destaque e Novos lançamentos)
function loadAlbumCover(album, card) {
  const key = "Álbum: " + album.title + " - " + album.artist;
  const searchTerm = album.title + " " + album.artist.split(" & ")[0];

  findCover(key, searchTerm, album.coverCountry, function (results) {
    return chooseAlbumResult(results, album);
  }, function (cover) {
    if (cover) {
      // O texto alternativo usa o nome como aparece no card: "Capa do álbum Caju, de Liniker"
      cover = { url: cover.url, type: album.type || "Álbum", album: album.title, artist: album.artist };
    }
    showRealCover(card, cover);
  });
}

/*
  Nos cards da Home e do Discover, a capa só é pesquisada quando o card está perto de
  aparecer na tela. Assim o site não faz dezenas de pesquisas ao mesmo tempo (o iTunes
  recusa pedidos demais) nem pesquisa capas de páginas que ainda estão escondidas.
*/
const coverLoaders = new WeakMap();
const coverObserver = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      coverObserver.unobserve(entry.target);
      coverLoaders.get(entry.target)();
    }
  });
}, { rootMargin: "200px" }) : null;

// cards: lista de elementos; items: dados de cada card, na mesma ordem; loader: loadRealCover ou loadAlbumCover
function loadCoversWhenVisible(cards, items, loader) {
  cards.forEach(function (card, i) {
    const load = function () {
      loader(items[i], card);
    };
    if (coverObserver) {
      coverLoaders.set(card, load);
      coverObserver.observe(card);
    } else {
      load(); // navegador antigo: pesquisa direto
    }
  });
}

// Para de observar os cards antigos antes de desenhar a lista de novo
function stopWatchingCovers(container) {
  if (!coverObserver) return;
  Array.from(container.children).forEach(function (card) {
    coverObserver.unobserve(card);
  });
}

$("soundtrack-change").addEventListener("click", function () {
  showStage("direction");
});

$("soundtrack-restart").addEventListener("click", function () {
  answers = {};
  currentQuestion = 0;
  selectedDirection = null;
  renderQuestion();
  showStage("quiz");
});


/* ---------- 14. DISCOVER (BUSCA E FILTROS) ---------- */
let activeFamily = "Todos";
const searchInput = $("search-input");

// Cria os botões de gênero a partir do catálogo
function renderGenreFilter() {
  const families = ["Todos"];
  CATALOG.forEach(function (song) {
    if (!families.includes(song.family)) families.push(song.family);
  });

  let html = "";
  families.forEach(function (family) {
    html += '<button type="button" class="chip" data-family="' + escapeHTML(family) + '" aria-pressed="' + (family === activeFamily) + '">' + escapeHTML(family) + "</button>";
  });
  $("genre-filter").innerHTML = html;

  document.querySelectorAll("#genre-filter .chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      activeFamily = chip.dataset.family;
      renderGenreFilter();
      filterDiscover();
      // Mantém o foco no botão escolhido depois de recriar a lista
      document.querySelector('#genre-filter .chip[data-family="' + activeFamily + '"]').focus();
    });
  });
}

function filterDiscover() {
  const query = normalizeText(searchInput.value.trim());

  // Filtra pelo texto (nome, artista, gênero, cidade) e pelo grupo de gênero
  const results = CATALOG.filter(function (song) {
    const searchable = normalizeText(song.title + " " + song.artist + " " + song.genre + " " + song.origin);
    const matchesText = searchable.includes(query);
    const matchesFamily = activeFamily === "Todos" || song.family === activeFamily;
    return matchesText && matchesFamily;
  });

  const isFiltering = query !== "" || activeFamily !== "Todos";
  // Sem filtro, mostra só uma prévia para a página não ficar longa demais
  const visibleSongs = isFiltering ? results : results.slice(0, 9);
  const visibleArtists = isFiltering ? results : results.slice(0, 8);

  // Artistas
  let artistsHTML = "";
  visibleArtists.forEach(function (song) {
    artistsHTML += artistCardHTML(song, ARTIST_PHOTOS[song.artist]); // com foto real (se houver)
  });
  $("result-artists").innerHTML = artistsHTML || '<p class="empty-state">Nenhum artista encontrado.</p>';
  setupArtistButtons($("result-artists"));

  // Músicas
  let songsHTML = "";
  visibleSongs.forEach(function (song) {
    songsHTML +=
      '<li class="track-item">' +
        coverHTML(song, "Capa ilustrativa da música " + song.title) +
        "<div><h3>" + escapeHTML(song.title) + "</h3>" +
        "<p>" + escapeHTML(song.artist) + " · " + escapeHTML(song.genre) + "</p></div>" +
      "</li>";
  });
  stopWatchingCovers($("result-songs"));
  $("result-songs").innerHTML = songsHTML || '<li class="empty-state">Nenhuma música encontrada. Tente outro nome ou gênero.</li>';
  // Capas reais (iTunes): a mesma busca usada no Daily Check-in
  loadCoversWhenVisible(document.querySelectorAll("#result-songs .track-item"), visibleSongs, loadRealCover);

  // Mensagem de status (lida por leitores de tela)
  if (!isFiltering) {
    $("search-status").textContent = "Mostrando destaques. Use a busca ou os gêneros para explorar os " + CATALOG.length + " artistas do catálogo.";
  } else if (results.length === 0) {
    $("search-status").textContent = "Nenhum resultado encontrado.";
  } else {
    $("search-status").textContent = results.length + (results.length === 1 ? " resultado encontrado." : " resultados encontrados.");
  }
}

function renderDiscoverExtras() {
  let albumsHTML = "";
  ALBUMS.forEach(function (album) {
    albumsHTML += albumCardHTML(album, album.info);
  });
  $("featured-albums").innerHTML = albumsHTML;

  let releasesHTML = "";
  RELEASES.forEach(function (release) {
    releasesHTML += albumCardHTML(release, release.type + " · " + release.date);
  });
  $("all-releases").innerHTML = releasesHTML;

  // Capas reais (iTunes), pesquisadas quando os cards aparecem na tela
  loadCoversWhenVisible(document.querySelectorAll("#featured-albums .album-card"), ALBUMS, loadAlbumCover);
  loadCoversWhenVisible(document.querySelectorAll("#all-releases .album-card"), RELEASES, loadAlbumCover);

  // <details> abre e fecha o texto sem precisar de JavaScript extra
  let editorialHTML = "";
  EDITORIALS.forEach(function (item) {
    editorialHTML +=
      '<article class="editorial-card">' +
        '<img src="' + photo(item.img, 700) + '" alt="' + escapeHTML(item.alt) + '" loading="lazy">' +
        '<div class="editorial-body">' +
          '<p class="eyebrow">' + item.tag + "</p>" +
          "<h3>" + item.title + "</h3>" +
          "<p>" + item.summary + "</p>" +
          "<details><summary>Ler recomendação</summary><p>" + item.more + "</p></details>" +
        "</div>" +
      "</article>";
  });
  $("editorial-grid").innerHTML = editorialHTML;
}

searchInput.addEventListener("input", filterDiscover);

$("search-form").addEventListener("submit", function (event) {
  event.preventDefault(); // a busca já acontece enquanto digita
});

$("search-clear").addEventListener("click", function () {
  searchInput.value = "";
  activeFamily = "Todos";
  renderGenreFilter();
  filterDiscover();
  searchInput.focus();
});


/* ---------- 15. LOGIN DEMONSTRATIVO ---------- */
// Não existe autenticação real: guardamos apenas nome e e-mail no LocalStorage.
// Nenhuma senha é salva.
let authMode = "login";

// Funções de validação reutilizadas no login e no contato
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function setFieldError(input, message) {
  const errorElement = $(input.id + "-error");
  errorElement.textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
}

// Remove o erro do campo assim que o usuário começa a corrigir
function clearErrorOnInput(input) {
  input.addEventListener("input", function () {
    if (input.getAttribute("aria-invalid") === "true") {
      setFieldError(input, "");
    }
  });
}

function getAccounts() {
  try {
    return JSON.parse(storageGet("feels-accounts")) || [];
  } catch (erro) {
    return [];
  }
}

function getCurrentUser() {
  try {
    return JSON.parse(storageGet("feels-user"));
  } catch (erro) {
    return null;
  }
}

function setAuthMode(mode) {
  authMode = mode;
  const isSignup = mode === "signup";
  $("field-name").hidden = !isSignup;
  $("auth-submit").textContent = isSignup ? "Criar conta" : "Entrar";
  $("auth-password").setAttribute("autocomplete", isSignup ? "new-password" : "current-password");
  $("tab-login").classList.toggle("active", !isSignup);
  $("tab-signup").classList.toggle("active", isSignup);
  $("tab-login").setAttribute("aria-pressed", String(!isSignup));
  $("tab-signup").setAttribute("aria-pressed", String(isSignup));
  $("auth-message").textContent = "";
  ["auth-name", "auth-email", "auth-password"].forEach(function (id) {
    setFieldError($(id), "");
  });
}

// Atualiza a tela conforme o usuário esteja "conectado" ou não
function updateAuthUI() {
  const user = getCurrentUser();
  if (user) {
    $("auth-logged").hidden = false;
    $("auth-forms").hidden = true;
    $("auth-welcome").textContent = "Você está conectado como " + user.name + " (" + user.email + "). Que tal fazer o check-in de hoje?";
    $("nav-login").textContent = "Olá, " + user.name.split(" ")[0];
  } else {
    $("auth-logged").hidden = true;
    $("auth-forms").hidden = false;
    $("nav-login").textContent = "Entrar";
  }
}

$("tab-login").addEventListener("click", function () { setAuthMode("login"); });
$("tab-signup").addEventListener("click", function () { setAuthMode("signup"); });

// Mostrar/ocultar senha
$("toggle-password").addEventListener("click", function () {
  const input = $("auth-password");
  const isHidden = input.type === "password";
  input.type = isHidden ? "text" : "password";
  this.textContent = isHidden ? "Ocultar" : "Mostrar";
  this.setAttribute("aria-label", isHidden ? "Ocultar senha" : "Mostrar senha");
});

["auth-name", "auth-email", "auth-password"].forEach(function (id) {
  clearErrorOnInput($(id));
});

$("auth-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const nameInput = $("auth-name");
  const emailInput = $("auth-email");
  const passwordInput = $("auth-password");
  const name = nameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  let firstInvalid = null;

  // Validação de cada campo
  if (authMode === "signup" && name.length < 2) {
    setFieldError(nameInput, "Digite seu nome (mínimo de 2 letras).");
    firstInvalid = firstInvalid || nameInput;
  } else {
    setFieldError(nameInput, "");
  }

  if (!isValidEmail(email)) {
    setFieldError(emailInput, "Digite um e-mail válido, como nome@exemplo.com.");
    firstInvalid = firstInvalid || emailInput;
  } else {
    setFieldError(emailInput, "");
  }

  if (password.length < 6) {
    setFieldError(passwordInput, "A senha precisa ter pelo menos 6 caracteres.");
    firstInvalid = firstInvalid || passwordInput;
  } else {
    setFieldError(passwordInput, "");
  }

  const message = $("auth-message");
  message.className = "form-message";

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  const accounts = getAccounts();
  const existing = accounts.find(function (account) {
    return account.email === email;
  });

  if (authMode === "signup") {
    if (existing) {
      message.textContent = "Este e-mail já tem uma conta. Use a aba “Entrar”.";
      message.classList.add("error");
      return;
    }
    const newUser = { name: name, email: email };
    accounts.push(newUser);
    storageSet("feels-accounts", JSON.stringify(accounts));
    storageSet("feels-user", JSON.stringify(newUser));
  } else {
    if (!existing) {
      message.textContent = "Conta não encontrada. Crie uma conta fictícia na aba “Criar conta”.";
      message.classList.add("error");
      return;
    }
    storageSet("feels-user", JSON.stringify(existing));
  }

  $("auth-form").reset();
  updateAuthUI();
  $("titulo-login").focus();
});

$("logout-btn").addEventListener("click", function () {
  storageRemove("feels-user");
  setAuthMode("login");
  updateAuthUI();
  $("auth-email").focus();
});


/* ---------- 16. CONTATO ---------- */
const contactFields = ["contact-name", "contact-email", "contact-subject", "contact-message"];

contactFields.forEach(function (id) {
  clearErrorOnInput($(id));
  $(id).addEventListener("change", function () {
    if ($(id).getAttribute("aria-invalid") === "true") setFieldError($(id), "");
  });
});

$("contact-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const name = $("contact-name");
  const email = $("contact-email");
  const subject = $("contact-subject");
  const message = $("contact-message");
  const status = $("contact-message-status");
  let firstInvalid = null;

  // Cada verificação: [campo, condição de erro, mensagem]
  const checks = [
    [name, name.value.trim().length < 2, "Digite seu nome (mínimo de 2 letras)."],
    [email, !isValidEmail(email.value.trim()), "Digite um e-mail válido, como nome@exemplo.com."],
    [subject, subject.value === "", "Selecione um assunto."],
    [message, message.value.trim().length < 10, "A mensagem precisa ter pelo menos 10 caracteres."]
  ];

  checks.forEach(function (check) {
    const field = check[0];
    const hasError = check[1];
    setFieldError(field, hasError ? check[2] : "");
    if (hasError && !firstInvalid) firstInvalid = field;
  });

  if (firstInvalid) {
    status.className = "form-message error";
    status.textContent = "Confira os campos destacados.";
    firstInvalid.focus();
    return;
  }

  status.className = "form-message success";
  status.textContent = "Obrigado, " + name.value.trim().split(" ")[0] + "! Sua mensagem foi registrada. (Demonstração: nenhum e-mail é enviado de verdade.)";
  $("contact-form").reset();
});


/* ---------- 17. INICIALIZAÇÃO ---------- */
function init() {
  // Tema salvo (o padrão é escuro)
  applyTheme(storageGet("feels-theme") === "light" ? "light" : "dark");

  // Tamanho de fonte salvo
  const savedFont = Number(storageGet("feels-font"));
  if (savedFont >= 0 && savedFont < FONT_SIZES.length && storageGet("feels-font") !== null) {
    fontIndex = savedFont;
  }
  applyFontSize();

  // Monta as seções
  renderCarousel();
  startCarousel();
  renderHome();
  renderQuestion();
  showStage("quiz", false);
  loadSavedStory();
  renderGenreFilter();
  filterDiscover();
  renderDiscoverExtras();
  setAuthMode("login");
  updateAuthUI();
  $("year").textContent = new Date().getFullYear();

  // Abre a página indicada no endereço (ou o Início)
  const pageId = location.hash.replace("#", "");
  showPage(PAGES.includes(pageId) ? pageId : "inicio", false);
}

init();
