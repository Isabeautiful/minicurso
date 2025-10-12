// components/CartaUno.tsx
import { motion } from 'framer-motion';
import type { Carta } from '../types/gametypes';

interface CartaUnoProps {
  carta: Carta;
  onClick?: () => void;
  selecionada?: boolean;
  jogavel?: boolean;
  virada?: boolean;
}

export function CartaUno({ carta, onClick, selecionada = false, jogavel = true, virada = false }: CartaUnoProps) {
  if (virada) {
    return (
      <motion.div className="carta carta-virada">
        <div className="carta-verso">
          <div className="logo-uno">UNO</div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`carta carta-${carta.cor} ${selecionada ? 'carta-selecionada' : ''} ${!jogavel ? 'carta-inativa' : ''}`}
      onClick={jogavel ? onClick : undefined}
      whileHover={jogavel ? { scale: 1.05, y: -5 } : {}}
      whileTap={jogavel ? { scale: 0.95 } : {}}
    >
      <div className="carta-topo">
        <span className="carta-valor-pequeno">{getSimboloCarta(carta.valor)}</span>
      </div>
      
      <div className="carta-centro">
        <span className="carta-valor-grande">{getSimboloCarta(carta.valor)}</span>
      </div>
      
      <div className="carta-base">
        <span className="carta-valor-pequeno">{getSimboloCarta(carta.valor)}</span>
      </div>
    </motion.div>
  );
}

function getSimboloCarta(valor: string): string {
  const simbolos: Record<string, string> = {
    'pular': '⏭️',
    'reverter': '🔄',
    '+2': '+2',
    'curinga': '🌈',
    'curinga+4': '+4'
  };
  return simbolos[valor] || valor;
}