export default {
  name: 'Lbeldi',
  meta: {
    title: 'Compra a cooperativas marroquíes y conoce su historia',
    description:
      'Un mercado donde las cooperativas marroquíes cuentan su historia y venden lo que hacen: alfombras, aceite de argán, miel, cerámica. Libre y gratuito, en inglés, francés, árabe y español.',
    tagline: 'Beldi es como los marroquíes llaman a lo auténtico: de aquí y hecho a mano.',
  },
  hero: {
    title: 'Cada nudo tiene un nombre.',
    lead: 'Lbeldi es un mercado donde las cooperativas marroquíes cuentan su historia y te venden directamente lo que hacen.',
    cta: 'Ver cómo funciona',
    cta2: 'Instalarlo en tu equipo',
  },
  strip: [
    'Aceite de argán',
    'Alfombras',
    'Miel',
    'Cerámica',
    'Aceite de oliva',
    'Especias y hierbas',
    'Textiles',
    'Cosmética natural',
    'Alimentación',
    'Artesanía',
  ],
  steps: {
    title: 'Del telar a tu puerta',
    lead: 'Son pantallas reales, tomadas de la aplicación con sus datos de demostración. Las cooperativas que aparecen son ficticias.',
    items: [
      [
        'Empieza por donde quieras',
        'Por categoría, con el buscador o por una cooperativa de alguna de las doce regiones.',
      ],
      [
        'Lee quién lo hizo',
        'Cada cooperativa se cuenta por capítulos: quiénes son, dónde trabajan y cómo lo hacen.',
      ],
      ['Elige una pieza', 'Cómo se hace, cuánto pesa, cuántas quedan y el precio en tu moneda.'],
      ['Paga una sola vez', 'Un carrito y un pago, aunque compres a varias cooperativas.'],
      [
        'Sigue el paquete',
        'Cada cooperativa envía el suyo. Recibes un correo y un número de seguimiento.',
      ],
    ],
  },
  play: {
    title: 'Teje tu propia alfombra',
    text: 'En la aplicación, una cooperativa sin foto recibe una alfombra, siempre la misma para la misma tienda. Escribe un nombre y mira la tuya.',
    label: 'Un nombre',
    name: 'Tamount',
    caption: 'Tinte: {dye}. Motivo {motif} de 3.',
    dyes: ['rubia', 'índigo', 'azafrán', 'oliva', 'ninguno, lana natural'],
    save: 'Guardar esta alfombra',
  },
  features: {
    title: 'La persona viene con el producto',
    items: [
      [
        'Una tienda con caras',
        'Diez categorías, un buscador y el nombre de la cooperativa en cada pieza.',
      ],
      [
        'Historias por capítulos',
        'Textos y fotos hasta en cuatro idiomas, con otro de reserva si falta alguno.',
      ],
      ['Un carrito, muchas manos', 'Un solo pago se convierte en un pedido para cada cooperativa.'],
      [
        'Un panel para las cooperativas',
        'Historia, fotos, productos, existencias y pedidos, del pago a la entrega.',
      ],
      [
        'Verificado por una persona',
        'Una cooperativa queda oculta hasta que un administrador comprueba su registro.',
      ],
      ['Cuatro monedas', 'En dírhams, euros, dólares o libras. El cobro es siempre en dírhams.'],
      [
        'Fotos sin riesgo',
        'Cada imagen se redimensiona y pierde su ubicación y los datos de la cámara.',
      ],
    ],
  },
  langs: {
    title: 'Cuatro idiomas, en ambos sentidos',
    text: 'Inglés, francés, árabe y español. Los títulos árabes van en cúfico, como en la madera tallada, y toda la página se da la vuelta.',
  },
  cases: {
    title: 'Para quién es',
    items: [
      {
        who: 'Compradores',
        title: 'Una alfombra de verdad, no un recuerdo',
        points: ['Saber quién la hizo y cómo', 'Pagar de una vez', 'Seguir cada paquete'],
      },
      {
        who: 'Cooperativas',
        title: 'Conocida en el valle, desconocida en la red',
        points: [
          'Contar su historia con sus palabras',
          'Vender sin intermediarios',
          'Llevar los pedidos en una página',
        ],
      },
      {
        who: 'Redes y asociaciones',
        title: 'Cincuenta cooperativas, un mercado',
        points: [
          'Alojar un mercado con su nombre',
          'Verificar quién puede vender',
          'Añadir categorías e idiomas',
        ],
      },
    ],
  },
  tryit: {
    title: 'Monta el telar en casa',
    text: 'Una orden arranca la base de datos, la API, la web y un buzón de correo, con cooperativas y productos de demostración. Solo necesitas Docker.',
    cta: 'Seguir el tutorial',
    after:
      'Entra como buyer@lbeldi.test, azilal@lbeldi.test (una cooperativa) o admin@lbeldi.test, con la contraseña que hayas elegido.',
  },
  next: { tech: 'Cómo está hecho', contribute: 'Participar', docs: 'Leer las guías' },
  tech: {
    title: 'Un solo hilo de principio a fin',
    lead: 'Una API, una web y una aplicación móvil en un mismo repositorio TypeScript, unidas por un paquete común de reglas, tipos y traducciones.',
    facts: [
      ['{endpoints}', 'rutas de API, documentadas desde el código'],
      ['1', 'lenguaje, de la base de datos al teléfono'],
      ['12', 'regiones de Marruecos cubiertas'],
      ['4', 'idiomas, comprobados por el compilador'],
    ],
    flow: {
      title: 'Sigue una petición',
      text: 'Elige una situación y mira qué parte del sistema trabaja.',
      nodes: {
        browser: 'Páginas, carrito y cuenta',
        mobile: 'Android e iOS',
        web: 'Genera historias y productos',
        api: 'Dueña de los datos y las reglas',
        db: 'Cuentas, productos, pedidos',
        cmi: 'Pagos con tarjeta',
        smtp: 'Correos',
        files: 'Fotos',
      },
      flows: [
        {
          name: 'Leer una historia',
          steps: [
            ['browser', 'Un visitante abre la página de una cooperativa en su idioma.'],
            ['web', 'Next.js la genera en el servidor: es rápida y los buscadores pueden leerla.'],
            ['api', 'La API solo responde si la cooperativa está verificada.'],
            ['db', 'Los textos se guardan por idioma. Si falta uno, otro ocupa su lugar.'],
          ],
        },
        {
          name: 'Comprar a dos cooperativas',
          steps: [
            [
              'browser',
              'El carrito se envía una vez y se comprueba con las reglas comunes a todas las aplicaciones.',
            ],
            ['db', 'Se reservan las existencias y se crea un pedido por cooperativa.'],
            [
              'cmi',
              'El comprador paga en la página de CMI. Ningún número de tarjeta pasa por Lbeldi.',
            ],
            ['api', 'CMI responde con un resultado firmado, que se aplica una sola vez.'],
            ['smtp', 'El comprador y cada cooperativa reciben un correo en su idioma.'],
          ],
        },
        {
          name: 'Subir una foto',
          steps: [
            ['browser', 'Una cooperativa elige una foto de su teléfono.'],
            ['api', 'Se endereza, se limita a 2000 píxeles y pierde su ubicación.'],
            ['files', 'Se guarda en WebP con un nombre aleatorio, en disco o en S3.'],
            ['web', 'La página la muestra en lugar de la alfombra tejida.'],
          ],
        },
      ],
    },
    decisions: {
      title: 'Decisiones, con su precio',
      items: [
        [
          'TypeScript en todas partes',
          'Tipos, validación y traducciones se escriben una vez y sirven a la API, la web y la aplicación.',
          'El paquete común debe construirse antes que el resto.',
        ],
        [
          'Un pago, varios pedidos',
          'Cada cooperativa envía su paquete, así que cada una tiene su pedido y el comprador paga una vez.',
          'Reembolsos y estados se llevan pedido a pedido.',
        ],
        [
          'Las historias se generan en el servidor',
          'Deben abrirse rápido con mala conexión y aparecer en los buscadores.',
          'La web necesita un servidor Node.',
        ],
        [
          'El texto es un dato, por idioma',
          'Una cooperativa escribe en el idioma que conoce. El lector recibe la versión más cercana.',
          'Buscar en cuatro idiomas pide más cuidado.',
        ],
        [
          'Cobrar solo en dírhams',
          'Las otras monedas orientan al comprador. Hay un único precio real.',
          'El banco del comprador fija el cambio final.',
        ],
        [
          'Los pagos, tras una interfaz',
          'Un simulador para desarrollo, CMI para Marruecos y sitio para otros sin tocar los pedidos.',
          'Cada pasarela nueva necesita su adaptador y sus tests.',
        ],
      ],
    },
    stack: {
      title: 'Las tecnologías',
      parts: {
        api: [
          'API',
          'Un módulo por función, migraciones versionadas y fotos recodificadas al llegar.',
        ],
        web: [
          'Web',
          'Componentes de servidor para lo público y de cliente para el carrito y las cuentas.',
        ],
        mobile: [
          'Aplicación móvil',
          'Android e iOS nativos desde un solo código, para comprar y seguir pedidos.',
        ],
        shared: [
          'Paquete común',
          'Esquemas, precios, regiones, estados, mensajes y las alfombras.',
        ],
        tests: [
          'Tests',
          'La API con una base real, y navegadores que compran, envían y verifican.',
        ],
        ops: [
          'Entrega',
          'Imágenes para la API y la web, un sistema Compose y un contenedor de desarrollo.',
        ],
      },
    },
    integrations: {
      title: 'Con qué se conecta',
      items: [
        ['CMI', 'Pagos con tarjeta de los bancos marroquíes, en su propia página y con 3D Secure.'],
        ['Otras pasarelas', 'Stripe, PayPal o Payzone se pueden añadir tras la misma interfaz.'],
        [
          'Almacenamiento compatible con S3',
          'AWS S3, Cloudflare R2 o SeaweedFS para las fotos. Una carpeta local por defecto.',
        ],
        [
          'SMTP',
          'Correos de pedidos con cualquier proveedor. En desarrollo se quedan en un buzón local.',
        ],
        ['Tipos de cambio', 'Incluidos, y sustituibles con un solo ajuste.'],
        [
          'Tu aplicación',
          'La API es pública y está documentada. En los ejemplos hay un cliente tipado.',
        ],
      ],
    },
    api: {
      title: 'Una API que se lee',
      text: 'JSON sobre HTTP, textos en todos los idiomas y precios en céntimos. Ver cooperativas y productos no requiere cuenta.',
    },
    quality: {
      title: 'Lo que asegura la calidad',
      items: [
        [
          'Acceso vigilado',
          'Las contraseñas se guardan con hash bcrypt y el acceso se limita a diez intentos por minuto.',
        ],
        [
          'Ningún precio del navegador',
          'La API calcula cada total por su cuenta, en céntimos enteros.',
        ],
        ['Tests sobre lo real', 'Los tests de la API usan PostgreSQL, no un simulacro.'],
        [
          'Una compra completa, siempre',
          'Playwright compra, paga, envía y verifica con las aplicaciones en marcha.',
        ],
        [
          'Legible para todos',
          'El contraste cumple WCAG AA, todo se usa con teclado y la página se invierte en árabe.',
        ],
        [
          'No falta ni una palabra',
          'El compilador rechaza una traducción a la que le falte un mensaje.',
        ],
      ],
    },
    scale: {
      title: 'Crece cuando hace falta',
      text: 'Las mismas imágenes van de un servidor pequeño a un clúster. La guía dice cuándo merece la pena cada paso.',
      items: [
        ['Un servidor', 'Docker Compose detrás de una CDN, con una copia de seguridad cada noche.'],
        [
          'Servicios gestionados',
          'Una base gestionada, S3 para las fotos y dos copias de cada aplicación.',
        ],
        [
          'Mucho tráfico',
          'Una caché, una cola y réplicas de lectura, solo si las medidas lo piden.',
        ],
      ],
    },
  },
  contribute: {
    title: 'Añade tu hilo',
    lead: 'Corrige una frase, añade una categoría, crea una función. El tutorial recorre todo el proyecto en una hora, más o menos.',
    stepsTitle: 'Tu primer cambio',
    steps: [
      [
        'Descarga el código',
        'Necesitas Node.js 22, pnpm 10 y Docker. O abre el contenedor de desarrollo, que lo trae todo.',
      ],
      [
        'Arranca las aplicaciones',
        'La carga de datos muestra la contraseña de las cuentas de demostración. La web se recarga mientras escribes.',
      ],
      ['Pasa las comprobaciones', 'Las mismas que la CI: linter, formato, tipos y tests.'],
      [
        'Abre una pull request',
        'Trabaja en una rama y usa Conventional Commits. La CI también construye las imágenes y la aplicación móvil.',
      ],
    ],
    waysTitle: 'Formas de ayudar',
    ways: [
      [
        'Escribir una función',
        'El capítulo 3 del tutorial añade una categoría, en todos los sitios necesarios.',
      ],
      ['Mejorar una traducción', 'Cada idioma es un archivo, y el compilador avisa si falta algo.'],
      ['Informar de un problema', 'Di qué hiciste, qué esperabas y qué pasó.'],
      [
        'Informar de una vulnerabilidad',
        'En privado, por favor. La política de seguridad explica cómo.',
      ],
    ],
  },
  docs: {
    tutorial: ['Tutorial', 'Cuatro capítulos, del primer arranque a la primera pull request'],
    'tutorial-1': ['1. Arrancar y explorar', 'Hacer de comprador, cooperativa y administrador'],
    'tutorial-2': ['2. Seguir un pedido', 'Del botón del carrito al correo recibido'],
    'tutorial-3': ['3. Tu primera función', 'Añadir una categoría en cada aplicación'],
    'tutorial-4': ['4. Y después', 'Elegir algo real en lo que trabajar'],
    architecture: ['Arquitectura', 'Aplicaciones, datos, vida de un pedido y decisiones'],
    design: ['Guía de marca', 'Logo, colores, tipografía y alfombras tejidas'],
    scaling: ['Escalado y alojamiento', 'Tres etapas, dónde alojar y costes'],
    development: ['Desarrollo', 'Instalar, ejecutar y probar cada aplicación'],
    configuration: ['Configuración', 'Cada ajuste, su valor por defecto y su uso'],
    deployment: ['Despliegue', 'Publicar con HTTPS, copias de seguridad y actualizaciones'],
    payments: ['Pagos', 'El simulador, CMI y cómo añadir una pasarela'],
    examples: ['Ejemplos', 'Qué hay en la carpeta y cómo ejecutarlo'],
    'example-api-client': ['Cliente de API', 'Un script tipado que explora y hace un pedido'],
    contributing: ['Guía de contribución', 'Ramas, commits, revisiones y tests'],
    'code-of-conduct': ['Código de conducta', 'Cómo nos tratamos'],
    security: ['Política de seguridad', 'Informar de una vulnerabilidad en privado'],
    support: ['Ayuda', 'Dónde preguntar y qué incluir'],
    changelog: ['Registro de cambios', 'Qué cambió, versión a versión'],
  },
};
