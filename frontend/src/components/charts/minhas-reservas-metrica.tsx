'use client';

import { Book, Calendar, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ReservationCardProps {
  reserva: any;
  index: number;
}

export const ReservationCardFeatured = ({
  reserva,
  index,
}: ReservationCardProps) => {
  // Cálculo de prazos
  const dataExpiracao = new Date(reserva.data_expiracao);
  const hoje = new Date();

  hoje.setHours(0, 0, 0, 0);
  dataExpiracao.setHours(0, 0, 0, 0);

  const expiraHoje = dataExpiracao.getTime() === hoje.getTime();
  const isExpirado = dataExpiracao.getTime() < hoje.getTime();

  // Definição visual baseada no prazo
  let corBase = 'emerald'; // Verde para reservas normais
  let textoStatus = 'Disponível para Retirada';

  if (isExpirado) {
    corBase = 'red';
    textoStatus = 'Prazo Expirado';
  } else if (expiraHoje) {
    corBase = 'orange';
    textoStatus = 'Último dia para buscar';
  }

  const colorClasses = {
    emerald: {
      bg: 'bg-emerald-50 dark:bg-emerald-500/10',
      text: 'text-emerald-600 dark:text-emerald-300',
      border: 'border-emerald-100 dark:border-emerald-500/20',
      dot: 'bg-emerald-500',
    },
    orange: {
      bg: 'bg-orange-50 dark:bg-orange-500/10',
      text: 'text-orange-600 dark:text-orange-300',
      border: 'border-orange-100 dark:border-orange-500/20',
      dot: 'bg-orange-500',
    },
    red: {
      bg: 'bg-red-50 dark:bg-red-500/10',
      text: 'text-red-600 dark:text-red-300',
      border: 'border-red-100 dark:border-red-500/20',
      dot: 'bg-red-500',
    },
  }[corBase as 'emerald' | 'orange' | 'red'];

  return (
    <div
      style={{ animationDelay: `${700 + index * 100}ms` }}
      className="group flex w-full bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-700 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-500 animate-in fade-in slide-in-from-bottom-6 fill-mode-both"
    >
      {/* Thumbnail/Icon Placeholder */}
      <div className="w-24 md:w-32 bg-slate-50 dark:bg-slate-800 shrink-0 flex items-center justify-center relative border-r border-gray-50 dark:border-slate-700 overflow-hidden">
        <div className={`absolute inset-0 opacity-10 ${colorClasses.bg}`} />
        <Book
          size={32}
          className={`relative z-10 ${colorClasses.text} opacity-40 group-hover:scale-110 transition-transform duration-500`}
        />
      </div>

      <div className="p-5 flex flex-col justify-center flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span
            className={`w-1.5 h-1.5 rounded-full animate-pulse ${colorClasses.dot}`}
          />
          <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 dark:text-slate-400">
            Reserva Ativa
          </span>
        </div>

        <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100 leading-tight truncate group-hover:text-denin dark:group-hover:text-[#02cbfe] transition-colors">
          {reserva.titulo || 'Título do Livro'}
        </h3>

        <div className="mt-3 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-slate-300">
            <Clock size={14} className={colorClasses.text} />
            <span>
              Limite:{' '}
              <span className="text-gray-900 dark:text-slate-100 font-bold">
                {format(new Date(reserva.data_expiracao), "dd 'de' MMM", {
                  locale: ptBR,
                })}
              </span>
            </span>
          </div>

          <span
            className={`w-fit whitespace-nowrap text-[9px] font-black px-3 py-1 rounded-lg uppercase tracking-tighter border ${colorClasses.bg} ${colorClasses.text} ${colorClasses.border}`}
          >
            {textoStatus}
          </span>
        </div>
      </div>
    </div>
  );
};
