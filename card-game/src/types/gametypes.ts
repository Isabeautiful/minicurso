// types/gametypes.ts
export type Cor = 'vermelho' | 'azul' | 'verde' | 'amarelo';

export type ValorCarta = 
  | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
  | 'pular' | 'reverter' | '+2'
  | 'curinga' | 'curinga+4';

export type Carta = {
  id: string;
  cor: Cor | 'preto';
  valor: ValorCarta;
  pontos: number;
}

export type Jogador = {
  id: string;
  nome: string;
  mao: Carta[];
  isHumano: boolean;
}

export type EstadoJogo = {
  jogadores: Jogador[];
  monteCompra: Carta[];
  monteDescarte: Carta[];
  vez: number; // índice do jogador atual
  direcao: 1 | -1; // 1 = horário, -1 = anti-horário
  corAtual: Cor;
  vencedor: Jogador | null;
  estado: 'preparacao' | 'jogando' | 'finalizado';
}

// Baralho completo do UNO
export const BARALHO_COMPLETO: Carta[] = [];

// Cores disponíveis
const cores: Cor[] = ['vermelho', 'azul', 'verde', 'amarelo'];

// Criar cartas numeradas (0-9) e de ação para cada cor
cores.forEach(cor => {
  // Uma carta 0 de cada cor
  BARALHO_COMPLETO.push({
    id: `${cor}-0`,
    cor,
    valor: '0',
    pontos: 0
  });

  // Duas cartas de 1-9 para cada cor
  for (let i = 1; i <= 9; i++) {
    BARALHO_COMPLETO.push(
      {
        id: `${cor}-${i}-1`,
        cor,
        valor: i.toString() as ValorCarta,
        pontos: i
      },
      {
        id: `${cor}-${i}-2`,
        cor,
        valor: i.toString() as ValorCarta,
        pontos: i
      }
    );
  }

  // Cartas de ação (2 de cada)
  const acoes: ValorCarta[] = ['pular', 'reverter', '+2'];
  acoes.forEach(acao => {
    BARALHO_COMPLETO.push(
      {
        id: `${cor}-${acao}-1`,
        cor,
        valor: acao,
        pontos: 20
      },
      {
        id: `${cor}-${acao}-2`,
        cor,
        valor: acao,
        pontos: 20
      }
    );
  });
});

// Cartas curinga (4 de cada)
for (let i = 1; i <= 4; i++) {
  BARALHO_COMPLETO.push(
    {
      id: `curinga-${i}`,
      cor: 'preto',
      valor: 'curinga',
      pontos: 50
    },
    {
      id: `curinga+4-${i}`,
      cor: 'preto',
      valor: 'curinga+4',
      pontos: 50
    }
  );
}