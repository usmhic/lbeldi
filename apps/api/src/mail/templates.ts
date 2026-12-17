import { type Locale, isLocale } from '@lbeldi/shared';

/**
 * Plain-text transactional emails in the four interface languages. Keep them short:
 * they confirm what happened and link back to the site, where the details live.
 */
type Strings = {
  greeting: (name: string) => string;
  signature: string;
  orderPaid: {
    subject: (refs: string) => string;
    body: (refs: string, total: string) => string;
    link: string;
  };
  newOrder: {
    subject: (ref: string) => string;
    body: (ref: string, items: string) => string;
    link: string;
  };
  shipped: {
    subject: (ref: string) => string;
    body: (ref: string, coop: string) => string;
    tracking: (number: string) => string;
    link: string;
  };
  verified: { subject: string; body: (coop: string) => string };
  rejected: { subject: string; body: (coop: string) => string };
  suspended: { subject: string; body: (coop: string) => string };
  note: (note: string) => string;
  dashboardLink: string;
};

const strings: Record<Locale, Strings> = {
  en: {
    greeting: (name) => `Hello ${name},`,
    signature: 'The Lbeldi team',
    orderPaid: {
      subject: (refs) => `Your Lbeldi order ${refs} is confirmed`,
      body: (refs, total) =>
        `Thank you for your order. Your payment of ${total} went through and the cooperatives have been told. Order reference: ${refs}. Each cooperative ships its own parcel, and you will get an email when it leaves.`,
      link: 'Follow your orders:',
    },
    newOrder: {
      subject: (ref) => `New paid order ${ref}`,
      body: (ref, items) => `You have a new paid order, ${ref}, to prepare:\n\n${items}`,
      link: 'Open your orders:',
    },
    shipped: {
      subject: (ref) => `Your order ${ref} is on its way`,
      body: (ref, coop) => `${coop} has shipped your order ${ref}.`,
      tracking: (number) => `Tracking number: ${number}`,
      link: 'See your orders:',
    },
    verified: {
      subject: 'Your cooperative is verified on Lbeldi',
      body: (coop) =>
        `Good news: ${coop} is now verified. Your story page and your active products are visible to buyers.`,
    },
    rejected: {
      subject: 'Your Lbeldi verification needs changes',
      body: (coop) =>
        `We could not verify ${coop} yet. Please update your details and we will review them again.`,
    },
    suspended: {
      subject: 'Your cooperative is paused on Lbeldi',
      body: (coop) =>
        `${coop} is paused for now, so buyers cannot see it. Contact us if you have questions.`,
    },
    note: (note) => `Note from the Lbeldi team: ${note}`,
    dashboardLink: 'Open your dashboard:',
  },
  fr: {
    greeting: (name) => `Bonjour ${name},`,
    signature: "L'équipe Lbeldi",
    orderPaid: {
      subject: (refs) => `Votre commande Lbeldi ${refs} est confirmée`,
      body: (refs, total) =>
        `Merci pour votre commande. Votre paiement de ${total} a bien été reçu et les coopératives ont été prévenues. Référence : ${refs}. Chaque coopérative expédie son propre colis et vous recevrez un e-mail à son départ.`,
      link: 'Suivre vos commandes :',
    },
    newOrder: {
      subject: (ref) => `Nouvelle commande payée ${ref}`,
      body: (ref, items) =>
        `Vous avez une nouvelle commande payée, ${ref}, à préparer :\n\n${items}`,
      link: 'Voir vos commandes :',
    },
    shipped: {
      subject: (ref) => `Votre commande ${ref} est en route`,
      body: (ref, coop) => `${coop} a expédié votre commande ${ref}.`,
      tracking: (number) => `Numéro de suivi : ${number}`,
      link: 'Voir vos commandes :',
    },
    verified: {
      subject: 'Votre coopérative est vérifiée sur Lbeldi',
      body: (coop) =>
        `Bonne nouvelle : ${coop} est maintenant vérifiée. Votre page et vos produits actifs sont visibles par les acheteurs.`,
    },
    rejected: {
      subject: 'Votre vérification Lbeldi demande des changements',
      body: (coop) =>
        `Nous n'avons pas encore pu vérifier ${coop}. Mettez vos informations à jour et nous les examinerons à nouveau.`,
    },
    suspended: {
      subject: 'Votre coopérative est en pause sur Lbeldi',
      body: (coop) =>
        `${coop} est en pause pour le moment et n'est plus visible par les acheteurs. Contactez-nous pour toute question.`,
    },
    note: (note) => `Message de l'équipe Lbeldi : ${note}`,
    dashboardLink: 'Ouvrir votre espace :',
  },
  es: {
    greeting: (name) => `Hola ${name}:`,
    signature: 'El equipo de Lbeldi',
    orderPaid: {
      subject: (refs) => `Tu pedido de Lbeldi ${refs} está confirmado`,
      body: (refs, total) =>
        `Gracias por tu pedido. Hemos recibido tu pago de ${total} y las cooperativas ya están avisadas. Referencia: ${refs}. Cada cooperativa envía su propio paquete y te escribiremos cuando salga.`,
      link: 'Sigue tus pedidos:',
    },
    newOrder: {
      subject: (ref) => `Nuevo pedido pagado ${ref}`,
      body: (ref, items) => `Tienes un nuevo pedido pagado, ${ref}, para preparar:\n\n${items}`,
      link: 'Abre tus pedidos:',
    },
    shipped: {
      subject: (ref) => `Tu pedido ${ref} está en camino`,
      body: (ref, coop) => `${coop} ha enviado tu pedido ${ref}.`,
      tracking: (number) => `Número de seguimiento: ${number}`,
      link: 'Ver tus pedidos:',
    },
    verified: {
      subject: 'Tu cooperativa está verificada en Lbeldi',
      body: (coop) =>
        `Buenas noticias: ${coop} ya está verificada. Tu página y tus productos activos son visibles para los compradores.`,
    },
    rejected: {
      subject: 'Tu verificación en Lbeldi necesita cambios',
      body: (coop) =>
        `Todavía no hemos podido verificar ${coop}. Actualiza tus datos y los revisaremos de nuevo.`,
    },
    suspended: {
      subject: 'Tu cooperativa está en pausa en Lbeldi',
      body: (coop) =>
        `${coop} está en pausa por ahora y los compradores no pueden verla. Escríbenos si tienes preguntas.`,
    },
    note: (note) => `Nota del equipo de Lbeldi: ${note}`,
    dashboardLink: 'Abre tu panel:',
  },
  ar: {
    greeting: (name) => `مرحبًا ${name}،`,
    signature: 'فريق لبلدي',
    orderPaid: {
      subject: (refs) => `تم تأكيد طلبك ${refs} على لبلدي`,
      body: (refs, total) =>
        `شكرًا على طلبك. تم استلام دفعتك بقيمة ${total} وتم إخبار التعاونيات. مرجع الطلب: ${refs}. كل تعاونية ترسل طردها بنفسها، وسنراسلك عند شحنه.`,
      link: 'تابع طلباتك:',
    },
    newOrder: {
      subject: (ref) => `طلب جديد مدفوع ${ref}`,
      body: (ref, items) => `لديك طلب جديد مدفوع، ${ref}، للتحضير:\n\n${items}`,
      link: 'افتح طلباتك:',
    },
    shipped: {
      subject: (ref) => `طلبك ${ref} في الطريق`,
      body: (ref, coop) => `قامت ${coop} بشحن طلبك ${ref}.`,
      tracking: (number) => `رقم التتبع: ${number}`,
      link: 'اطلع على طلباتك:',
    },
    verified: {
      subject: 'تم التحقق من تعاونيتك على لبلدي',
      body: (coop) => `خبر سار: تم التحقق من ${coop}. صفحتك ومنتجاتك النشطة أصبحت ظاهرة للمشترين.`,
    },
    rejected: {
      subject: 'التحقق من تعاونيتك على لبلدي يحتاج إلى تعديلات',
      body: (coop) => `لم نتمكن بعد من التحقق من ${coop}. حدّث معلوماتك وسنراجعها من جديد.`,
    },
    suspended: {
      subject: 'تعاونيتك متوقفة مؤقتًا على لبلدي',
      body: (coop) =>
        `${coop} متوقفة مؤقتًا ولا يراها المشترون الآن. تواصل معنا إن كانت لديك أسئلة.`,
    },
    note: (note) => `ملاحظة من فريق لبلدي: ${note}`,
    dashboardLink: 'افتح لوحة التحكم:',
  },
};

export function mailStrings(locale: string | null | undefined): Strings {
  return strings[isLocale(locale) ? locale : 'fr'];
}

/** Joins paragraphs with blank lines and adds the greeting and signature. */
export function compose(s: Strings, name: string, ...paragraphs: (string | false | undefined)[]) {
  return [s.greeting(name), ...paragraphs.filter(Boolean), s.signature].join('\n\n');
}
