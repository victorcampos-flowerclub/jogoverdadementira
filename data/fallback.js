// Banco interno de afirmações usado no "modo demonstração":
// entra automaticamente quando não há ANTHROPIC_API_KEY ou se a API falhar,
// para o jogo rodar de ponta a ponta mesmo offline. Todas em pt-BR.

const BANKS = {
  "cultura pop": [
    ["Harry Potter foi criado pela autora J.K. Rowling.", true, "Rowling publicou o primeiro livro em 1997."],
    ["O Homem-Aranha é um personagem da Marvel.", true, "Criado por Stan Lee e Steve Ditko em 1962."],
    ["Batman pertence à editora Marvel.", false, "Batman é um personagem da DC Comics."],
    ["Pikachu é um personagem da franquia Pokémon.", true, "É o mascote mais famoso de Pokémon."],
    ["A saga Star Wars foi criada por George Lucas.", true, "O primeiro filme estreou em 1977."],
    ["Super Mario é um personagem da Nintendo.", true, "Apareceu pela primeira vez em Donkey Kong (1981)."],
    ["A série Friends se passa na cidade de Los Angeles.", false, "Friends se passa em Nova York."],
    ["Beyoncé fez parte do grupo Destiny's Child.", true, "Foi vocalista do grupo antes da carreira solo."],
    ["O TikTok é uma plataforma de vídeos curtos.", true, "Ficou popular mundialmente a partir de 2018."],
  ],
  "história do brasil": [
    ["A independência do Brasil foi proclamada em 1822.", true, "Por Dom Pedro I, às margens do Ipiranga."],
    ["Brasília é a capital do Brasil desde 1960.", true, "Foi inaugurada no governo de Juscelino Kubitschek."],
    ["A escravidão foi abolida pela Lei Áurea em 1888.", true, "Assinada pela Princesa Isabel."],
    ["A capital do Brasil sempre foi Brasília.", false, "Antes foram Salvador e depois o Rio de Janeiro."],
    ["Pedro Álvares Cabral chegou ao Brasil em 1500.", true, "Marco do início da colonização portuguesa."],
    ["O Brasil foi colonizado principalmente pela Espanha.", false, "Foi colonizado por Portugal."],
    ["A Proclamação da República ocorreu em 1889.", true, "Liderada por Marechal Deodoro da Fonseca."],
    ["Tiradentes foi um líder da Inconfidência Mineira.", true, "Foi executado em 1792."],
    ["Dom Pedro II foi o último imperador do Brasil.", true, "Reinou até a Proclamação da República."],
  ],
  "geografia mundial": [
    ["O rio Nilo fica no continente africano.", true, "É um dos rios mais longos do mundo."],
    ["A Austrália é ao mesmo tempo um país e um continente.", true, "Ocupa quase todo o continente australiano."],
    ["A capital da Austrália é Sydney.", false, "A capital é Canberra."],
    ["O Monte Everest é a montanha mais alta do mundo.", true, "Tem cerca de 8.849 metros de altitude."],
    ["A Rússia é o maior país do mundo em área.", true, "Ocupa mais de 17 milhões de km²."],
    ["O deserto do Saara fica na Ásia.", false, "O Saara fica no norte da África."],
    ["O oceano Pacífico é o maior do planeta.", true, "Cobre cerca de um terço da superfície da Terra."],
    ["Portugal faz fronteira terrestre apenas com a Espanha.", true, "É seu único vizinho por terra."],
    ["Tóquio é a capital do Japão.", true, "É a maior área metropolitana do mundo."],
  ],
  ciência: [
    ["A água ferve a 100 °C ao nível do mar.", true, "A temperatura de ebulição cai em altitudes maiores."],
    ["O símbolo químico do ouro é 'Go'.", false, "O símbolo do ouro é 'Au' (do latim aurum)."],
    ["O corpo humano adulto tem 206 ossos.", true, "Bebês nascem com cerca de 300, que se fundem."],
    ["Os seres humanos usam apenas 10% do cérebro.", false, "É um mito; usamos praticamente todo o cérebro."],
    ["O diamante é formado por carbono.", true, "É carbono cristalizado sob alta pressão."],
    ["A velocidade da luz é de cerca de 300 mil km/s.", true, "É a maior velocidade conhecida no universo."],
    ["O sangue humano é azul dentro das veias.", false, "O sangue é sempre vermelho; parece azul pela pele."],
    ["Os morcegos são completamente cegos.", false, "Enxergam, e muitos usam ecolocalização."],
    ["O som viaja mais rápido que a luz.", false, "A luz é muitíssimo mais rápida que o som."],
  ],
  cinema: [
    ["O filme Titanic foi dirigido por James Cameron.", true, "Estreou em 1997 e venceu 11 Oscars."],
    ["O Poderoso Chefão é uma comédia romântica.", false, "É um drama sobre a máfia, dirigido por Coppola."],
    ["Cidade de Deus é um filme brasileiro.", true, "Dirigido por Fernando Meirelles em 2002."],
    ["Walt Disney criou o personagem Mickey Mouse.", true, "Junto com Ub Iwerks, em 1928."],
    ["Avatar (2009) foi dirigido por Steven Spielberg.", false, "Foi dirigido por James Cameron."],
    ["Charlie Chaplin foi um ícone do cinema mudo.", true, "Célebre pelo personagem 'O Vagabundo'."],
    ["Parasita foi o primeiro filme em língua não inglesa a vencer o Oscar de Melhor Filme.", true, "Venceu em 2020, dirigido por Bong Joon-ho."],
    ["O Oscar é entregue pela Academia de Artes e Ciências Cinematográficas.", true, "Nos Estados Unidos, desde 1929."],
    ["O primeiro filme falado surgiu antes do primeiro filme mudo.", false, "Os filmes mudos vieram primeiro."],
  ],
  futebol: [
    ["O Brasil é pentacampeão mundial de futebol.", true, "Venceu em 1958, 1962, 1970, 1994 e 2002."],
    ["A Copa do Mundo acontece a cada dois anos.", false, "Acontece a cada quatro anos."],
    ["Uma partida de futebol tem dois tempos de 45 minutos.", true, "Mais os acréscimos definidos pelo árbitro."],
    ["Um time começa a partida com 11 jogadores em campo.", true, "Incluindo o goleiro."],
    ["O cartão vermelho significa apenas uma advertência.", false, "O cartão vermelho resulta em expulsão."],
    ["A seleção da Alemanha venceu a Copa do Mundo de 2014.", true, "Na final contra a Argentina, no Brasil."],
    ["Pelé marcou mais de mil gols na carreira.", true, "Um dos maiores artilheiros da história."],
    ["Diego Maradona foi um jogador argentino.", true, "Ídolo que venceu a Copa de 1986."],
    ["O gol olímpico é marcado diretamente de um escanteio.", true, "Sem que a bola toque em outro jogador."],
  ],
  música: [
    ["Os Beatles são uma banda de origem britânica.", true, "Formada em Liverpool, na Inglaterra."],
    ["Mozart nasceu no Brasil.", false, "Mozart nasceu em Salzburgo, na Áustria."],
    ["Michael Jackson é conhecido como o 'Rei do Pop'.", true, "Vendeu centenas de milhões de discos."],
    ["Um piano padrão tem 88 teclas.", true, "52 brancas e 36 pretas."],
    ["O samba é um gênero musical de origem brasileira.", true, "Patrimônio cultural do país."],
    ["O rock and roll surgiu no século XVIII.", false, "Surgiu nos anos 1950, no século XX."],
    ["Beethoven compôs a Nona Sinfonia.", true, "Concluída quando ele já estava surdo."],
    ["Bob Marley é associado ao gênero reggae.", true, "Ícone da música jamaicana."],
    ["O violão tradicional tem seis cordas.", true, "Afinadas normalmente em Mi, Lá, Ré, Sol, Si, Mi."],
  ],
  animais: [
    ["O guepardo é o animal terrestre mais rápido.", true, "Pode ultrapassar 100 km/h em corridas curtas."],
    ["As baleias são mamíferos.", true, "Respiram ar e amamentam os filhotes."],
    ["Os golfinhos são peixes.", false, "Golfinhos são mamíferos, assim como as baleias."],
    ["As aranhas têm oito patas.", true, "Diferente dos insetos, que têm seis."],
    ["O polvo tem três corações.", true, "Dois bombeiam sangue às brânquias e um ao corpo."],
    ["O beija-flor consegue voar para trás.", true, "É uma das poucas aves capazes disso."],
    ["O elefante é o maior animal terrestre.", true, "O elefante-africano é o maior de todos."],
    ["O pinguim é um tipo de peixe.", false, "O pinguim é uma ave que não voa."],
    ["Os tubarões existem há mais tempo que as árvores.", true, "Surgiram há mais de 400 milhões de anos."],
  ],
  espaço: [
    ["O Sol é uma estrela.", true, "É a estrela central do nosso Sistema Solar."],
    ["Marte é conhecido como o Planeta Vermelho.", true, "A cor vem do óxido de ferro em sua superfície."],
    ["A Lua é maior que a Terra.", false, "A Lua tem cerca de um quarto do diâmetro da Terra."],
    ["Júpiter é o maior planeta do Sistema Solar.", true, "É um gigante gasoso."],
    ["Plutão ainda é classificado como planeta principal.", false, "Desde 2006 é considerado um planeta anão."],
    ["A luz do Sol leva cerca de 8 minutos para chegar à Terra.", true, "Percorre cerca de 150 milhões de km."],
    ["Vênus é o planeta mais quente do Sistema Solar.", true, "Devido ao intenso efeito estufa."],
    ["Saturno é o único planeta com anéis.", false, "Júpiter, Urano e Netuno também têm anéis."],
    ["Um ano em Marte é mais curto que um ano na Terra.", false, "Marte leva cerca de 687 dias para orbitar o Sol."],
  ],
  "curiosidades aleatórias": [
    ["O mel praticamente não estraga se bem armazenado.", true, "Potes de mel milenares foram achados comestíveis."],
    ["A Grande Muralha da China é visível a olho nu do espaço.", false, "É um mito; não é visível a olho nu da órbita."],
    ["A Torre Eiffel pode ficar um pouco mais alta no verão.", true, "O metal se expande com o calor."],
    ["O raio nunca cai duas vezes no mesmo lugar.", false, "Pode cair várias vezes no mesmo ponto."],
    ["Os flamingos já nascem cor-de-rosa.", false, "Nascem cinzas; a cor vem da alimentação."],
    ["Os polvos têm sangue azulado.", true, "Por causa da hemocianina, à base de cobre."],
    ["Um dia em Vênus é mais longo que um ano em Vênus.", true, "Vênus gira muito devagar em torno de si mesmo."],
    ["O corpo humano tem mais de 600 músculos.", true, "São responsáveis por todos os movimentos."],
    ["Os tubarões são mamíferos.", false, "Tubarões são peixes cartilaginosos."],
  ],
};

const GENERIC = BANKS["curiosidades aleatórias"];

function normalize(str) {
  return (str || "").toString().trim().toLowerCase();
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function toObj(entry) {
  return { text: entry[0], isTrue: entry[1], explanation: entry[2] };
}

// Seleciona `count` afirmações do banco do tema, evitando as já usadas.
// Se o banco esgotar, permite repetição para o jogo nunca travar.
export function getFallbackStatements(theme, count, avoid = []) {
  const bank = BANKS[normalize(theme)] || GENERIC;
  const used = new Set((avoid || []).map((t) => normalize(t)));

  const unused = shuffle(bank.filter((e) => !used.has(normalize(e[0]))));
  const picked = unused.slice(0, count);

  if (picked.length < count) {
    const extra = shuffle(bank).slice(0, count - picked.length);
    picked.push(...extra);
  }
  return picked.map(toObj);
}
