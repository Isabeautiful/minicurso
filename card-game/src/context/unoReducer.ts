// context/unoReducer.ts
import type { EstadoJogo, Carta, Jogador } from '../types/gametypes';
import { BARALHO_COMPLETO } from '../types/gametypes';

type AcaoUno =
  | { type: 'INICIAR_JOGO' }
  | { type: 'JOGAR_CARTA'; carta: Carta; jogadorIndex: number }
  | { type: 'COMPRAR_CARTA'; jogadorIndex: number }
  | { type: 'PASSAR_VEZ' }
  | { type: 'MUDAR_COR'; novaCor: string };

export function unoReducer(state: EstadoJogo, action: AcaoUno): EstadoJogo {
  switch (action.type) {
    case 'INICIAR_JOGO':
      return iniciarJogo();
    
    case 'JOGAR_CARTA':
      return jogarCarta(state, action.carta, action.jogadorIndex);
    
    case 'COMPRAR_CARTA':
      return comprarCarta(state, action.jogadorIndex);
    
    case 'PASSAR_VEZ':
      return passarVez(state);
    
    case 'MUDAR_COR':
      return mudarCor(state, action.novaCor);
    
    default:
      return state;
  }
}

function iniciarJogo(): EstadoJogo {
  // Embaralhar baralho
  const baralhoEmbaralhado = [...BARALHO_COMPLETO].sort(() => Math.random() - 0.5);
  
  // Distribuir 7 cartas para cada jogador (2 jogadores humanos)
  const jogadores: Jogador[] = [
    {
      id: 'jogador-1',
      nome: 'Jogador 1',
      mao: baralhoEmbaralhado.splice(0, 7),
      isHumano: true
    },
    {
      id: 'jogador-2',
      nome: 'Jogador 2',
      mao: baralhoEmbaralhado.splice(0, 7),
      isHumano: true
    }
  ];

  // Primeira carta do descarte (não pode ser curinga)
  let cartaInicial = baralhoEmbaralhado.pop()!;
  while (cartaInicial.cor === 'preto') {
    baralhoEmbaralhado.unshift(cartaInicial);
    cartaInicial = baralhoEmbaralhado.pop()!;
  }

  return {
    jogadores,
    monteCompra: baralhoEmbaralhado,
    monteDescarte: [cartaInicial],
    vez: 0, // Jogador 1 começa
    direcao: 1,
    corAtual: cartaInicial.cor as any,
    vencedor: null,
    estado: 'jogando'
  };
}

function jogarCarta(state: EstadoJogo, carta: Carta, jogadorIndex: number): EstadoJogo {
  if (jogadorIndex !== state.vez) return state;
  
  const jogador = state.jogadores[jogadorIndex];
  
  // Verificar se a carta é jogável
  if (!podeJogarCarta(carta, state.monteDescarte[0], state.corAtual)) {
    return state;
  }

  // Remover carta da mão do jogador
  const novaMao = jogador.mao.filter(c => c.id !== carta.id);
  const novosJogadores = [...state.jogadores];
  novosJogadores[jogadorIndex] = { ...jogador, mao: novaMao };

  // Adicionar carta ao descarte
  const novoDescarte = [carta, ...state.monteDescarte];

  // Verificar vitória
  if (novaMao.length === 0) {
    return {
      ...state,
      jogadores: novosJogadores,
      monteDescarte: novoDescarte,
      vencedor: jogador,
      estado: 'finalizado'
    };
  }

  // Aplicar efeitos da carta
  let proximaVez = state.vez;
  let novaDirecao = state.direcao;

  switch (carta.valor) {
    case 'pular':
      // Pula o próximo jogador
      proximaVez = getProximoJogador(state.vez, state.direcao, state.jogadores.length);
      break;
    
    case 'reverter':
      // Inverte a direção (em 2 jogadores, funciona como pular)
      novaDirecao = state.direcao === 1 ? -1 : 1;
      break;
    
    case '+2':
      // Próximo jogador compra 2 cartas e perde a vez
      const proximoJogador = getProximoJogador(state.vez, state.direcao, state.jogadores.length);
      const estadoComCompra = comprarMultiplasCartas(state, proximoJogador, 2);
      return {
        ...estadoComCompra,
        jogadores: novosJogadores,
        monteDescarte: novoDescarte,
        vez: getProximoJogador(proximoJogador, novaDirecao, state.jogadores.length),
        direcao: novaDirecao,
        corAtual: carta.cor === 'preto' ? state.corAtual : carta.cor
      };
    
    case 'curinga':
    case 'curinga+4':
      // Para curingas, mantém a vez atual para o jogador escolher a cor
      if (carta.valor === 'curinga+4') {
        const proximoJogador = getProximoJogador(state.vez, state.direcao, state.jogadores.length);
        const estadoComCompra = comprarMultiplasCartas(state, proximoJogador, 4);
        return {
          ...estadoComCompra,
          jogadores: novosJogadores,
          monteDescarte: novoDescarte,
          direcao: novaDirecao,
          corAtual: state.corAtual // Mantém até escolher nova cor
        };
      }
      // Para curinga normal, mantém a vez para escolher cor
      return {
        ...state,
        jogadores: novosJogadores,
        monteDescarte: novoDescarte,
        corAtual: state.corAtual // Mantém até escolher nova cor
      };
  }

  return {
    ...state,
    jogadores: novosJogadores,
    monteDescarte: novoDescarte,
    vez: proximaVez,
    direcao: novaDirecao,
    corAtual: carta.cor === 'preto' ? state.corAtual : carta.cor
  };
}

function comprarCarta(state: EstadoJogo, jogadorIndex: number): EstadoJogo {
  if (jogadorIndex !== state.vez) return state;
  
  const jogador = state.jogadores[jogadorIndex];
  
  // Verificar se há cartas no monte de compra
  if (state.monteCompra.length === 0) {
    // Se não há cartas, reembaralhar o descarte (exceto a carta do topo)
    const [cartaTopo, ...restoDescarte] = state.monteDescarte;
    const novoMonteCompra = [...restoDescarte].sort(() => Math.random() - 0.5);
    const novoDescarte = [cartaTopo];
    
    return {
      ...state,
      monteCompra: novoMonteCompra,
      monteDescarte: novoDescarte
    };
  }

  // Comprar uma carta
  const cartaComprada = state.monteCompra.pop()!;
  const novaMao = [...jogador.mao, cartaComprada];
  const novosJogadores = [...state.jogadores];
  novosJogadores[jogadorIndex] = { ...jogador, mao: novaMao };

  // Passar a vez automaticamente após comprar
  const proximaVez = getProximoJogador(state.vez, state.direcao, state.jogadores.length);

  return {
    ...state,
    jogadores: novosJogadores,
    monteCompra: [...state.monteCompra],
    vez: proximaVez
  };
}

function passarVez(state: EstadoJogo): EstadoJogo {
  const proximaVez = getProximoJogador(state.vez, state.direcao, state.jogadores.length);
  
  return {
    ...state,
    vez: proximaVez
  };
}

function mudarCor(state: EstadoJogo, novaCor: string): EstadoJogo {
  // Passar para o próximo jogador após mudar a cor
  const proximaVez = getProximoJogador(state.vez, state.direcao, state.jogadores.length);
  
  return {
    ...state,
    corAtual: novaCor as any,
    vez: proximaVez
  };
}

function podeJogarCarta(carta: Carta, cartaTopo: Carta, corAtual: string): boolean {
  // Curingas sempre podem ser jogados
  if (carta.cor === 'preto') return true;
  
  // Mesma cor ou mesmo valor
  return carta.cor === corAtual || carta.valor === cartaTopo.valor;
}

function getProximoJogador(vezAtual: number, direcao: number, totalJogadores: number): number {
  let proximo = vezAtual + direcao;
  if (proximo >= totalJogadores) proximo = 0;
  if (proximo < 0) proximo = totalJogadores - 1;
  return proximo;
}

function comprarMultiplasCartas(state: EstadoJogo, jogadorIndex: number, quantidade: number): EstadoJogo {
  const jogador = state.jogadores[jogadorIndex];
  
  // Verificar se há cartas suficientes no monte de compra
  let cartasParaComprar: Carta[] = [];
  let monteCompraRestante = [...state.monteCompra];
  
  for (let i = 0; i < quantidade; i++) {
    if (monteCompraRestante.length === 0) {
      break;
    }
    const carta = monteCompraRestante.pop()!;
    cartasParaComprar.push(carta);
  }
  
  const novaMao = [...jogador.mao, ...cartasParaComprar];
  const novosJogadores = [...state.jogadores];
  novosJogadores[jogadorIndex] = { ...jogador, mao: novaMao };

  return {
    ...state,
    jogadores: novosJogadores,
    monteCompra: monteCompraRestante
  };
}