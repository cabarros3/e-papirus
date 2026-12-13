import { BookOpen, ShieldCheck, Zap } from 'lucide-react';

export default function Features() {
  const items = [
    {
      icon: <BookOpen className="w-7 h-7" />,
      title: 'Vasto Acervo',
      desc: 'Acesso a milhares de itens.',
    },
    {
      icon: <Zap className="w-7 h-7" />,
      title: 'Acesso Rápido',
      desc: 'A gestão da sua leitura em qualquer dispositivo.',
    },
    {
      icon: <ShieldCheck className="w-7 h-7" />,
      title: 'Segurança',
      desc: 'Dados protegidos e leitura segura.',
    },
  ];

  return (
    <div className="grid w-full grid-cols-1 gap-5 rounded-2xl border border-white/70 bg-white/50 p-5 shadow-sm backdrop-blur-sm dark:border-slate-500/30 dark:bg-slate-800/60 dark:shadow-black/20 sm:p-6 md:grid-cols-3 md:gap-6">
      {items.map((item, i) => (
        <div
          key={i}
          className="group flex items-center gap-4 px-2 text-left"
        >
          <div className="rounded-2xl bg-denin/5 p-3 text-denin ring-1 ring-denin/10 transition-all duration-300 group-hover:bg-denin group-hover:text-white dark:bg-[#02cbfe]/10 dark:text-[#02cbfe] dark:ring-[#02cbfe]/20 dark:group-hover:bg-[#02cbfe] dark:group-hover:text-slate-900">
            {item.icon}
          </div>
          <div>
            <h3 className="text-base font-extrabold text-gray-900 dark:text-slate-100">
              {item.title}
            </h3>
            <p className="mt-1 text-sm font-medium leading-snug text-gray-600 dark:text-slate-300">
              {item.desc}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
