/**
 * Sample data for local development and demos. The cooperatives below are fictional.
 *
 * WARNING: this deletes every user, cooperative, product and order first.
 * It refuses to run when NODE_ENV=production. With `--if-empty` it only seeds a database that
 * has no users yet and otherwise leaves it untouched (used by `docker compose up`).
 *
 * Every demo account shares one password: SEED_DEMO_PASSWORD when set, otherwise a random
 * password that is printed at the end.
 */
import 'dotenv/config';
import { randomBytes } from 'node:crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '../src/generated/prisma/client.js';

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? 'postgresql://lbeldi@localhost:5432/lbeldi',
  }),
});

async function main() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('The seed wipes the database. It does not run with NODE_ENV=production.');
  }
  if (process.argv.includes('--if-empty') && (await prisma.user.count()) > 0) {
    console.log('The database already has users, so the demo data was not loaded.');
    return;
  }
  const demoPassword = process.env.SEED_DEMO_PASSWORD || randomBytes(9).toString('base64url');
  const passwordHash = await bcrypt.hash(demoPassword, 10);

  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.checkout.deleteMany();
  await prisma.storySection.deleteMany();
  await prisma.product.deleteMany();
  await prisma.cooperative.deleteMany();
  await prisma.user.deleteMany();
  await prisma.auditEntry.deleteMany();

  await prisma.user.create({
    data: { email: 'admin@lbeldi.test', name: 'Lbeldi Admin', role: 'ADMIN', passwordHash },
  });
  await prisma.user.create({
    data: { email: 'buyer@lbeldi.test', name: 'Sarah Buyer', role: 'BUYER', passwordHash },
  });

  await prisma.user.create({
    data: {
      email: 'tamount@lbeldi.test',
      name: 'Fatima Aït Lhaj',
      role: 'COOP_OWNER',
      passwordHash,
      cooperative: {
        create: {
          slug: 'tamount-argan',
          name: 'Coopérative Tamount',
          region: 'souss-massa',
          city: 'Tiznit',
          foundedYear: 2006,
          memberCount: 48,
          womenLed: true,
          status: 'VERIFIED',
          verifiedAt: new Date('2026-09-01'),
          certifications: ['ONSSA', 'Organic (sample)'],
          contactEmail: 'tamount@lbeldi.test',
          tagline: {
            en: 'Argan oil pressed by 48 women of the Anti-Atlas',
            es: 'Aceite de argán prensado por 48 mujeres del Antiatlas',
            fr: "Huile d'argan pressée par 48 femmes de l'Anti-Atlas",
            ar: 'زيت الأركان تعصره 48 امرأة من الأطلس الصغير',
          },
          story: {
            en: 'We started with twelve women and one stone mill. Today the cooperative pays its members a fair share of every bottle and funds literacy classes in the village.',
            es: 'Empezamos doce mujeres con un solo molino de piedra. Hoy la cooperativa paga a sus socias una parte justa de cada botella y financia clases de alfabetización en el pueblo.',
            fr: "Nous avons commencé à douze femmes avec une seule meule en pierre. Aujourd'hui, la coopérative reverse à ses membres une juste part de chaque flacon et finance des cours d'alphabétisation au village.",
            ar: 'بدأنا باثنتي عشرة امرأة ورحى حجرية واحدة. اليوم تمنح التعاونية عضواتها نصيبًا عادلًا من كل قارورة وتموّل دروس محو الأمية في الدوار.',
          },
          storySections: {
            create: [
              {
                position: 0,
                title: {
                  en: 'From the argan forest',
                  es: 'Del bosque de arganes',
                  fr: "De la forêt d'arganiers",
                  ar: 'من غابة الأركان',
                },
                body: {
                  en: 'The fruit is gathered after it falls, between June and August, from trees that grow only in southwestern Morocco.',
                  es: 'El fruto se recoge cuando cae, entre junio y agosto, de árboles que solo crecen en el suroeste de Marruecos.',
                  fr: 'Les fruits sont ramassés après leur chute, entre juin et août, sur des arbres qui ne poussent que dans le sud-ouest du Maroc.',
                  ar: 'تُجمع الثمار بعد سقوطها بين يونيو وغشت، من أشجار لا تنبت إلا في جنوب غرب المغرب.',
                },
              },
              {
                position: 1,
                title: {
                  en: 'Cracked by hand',
                  es: 'Partidas a mano',
                  fr: 'Concassées à la main',
                  ar: 'تكسير يدوي',
                },
                body: {
                  en: 'Each kernel is cracked between two stones. It takes a day of work to get enough kernels for one litre of oil.',
                  es: 'Cada almendra se parte entre dos piedras. Hace falta un día de trabajo para reunir las almendras de un litro de aceite.',
                  fr: "Chaque noix est cassée entre deux pierres. Il faut une journée de travail pour obtenir de quoi faire un litre d'huile.",
                  ar: 'تُكسر كل نواة بين حجرين. يتطلب الأمر يوم عمل كامل للحصول على ما يكفي للتر واحد من الزيت.',
                },
              },
            ],
          },
          products: {
            create: [
              {
                slug: 'culinary-argan-oil-250ml',
                category: 'argan',
                priceMad: 18000,
                stock: 120,
                weightGrams: 400,
                status: 'ACTIVE',
                title: {
                  en: 'Roasted culinary argan oil, 250 ml',
                  es: 'Aceite de argán culinario tostado, 250 ml',
                  fr: "Huile d'argan alimentaire torréfiée, 250 ml",
                  ar: 'زيت أركان غذائي محمص، 250 مل',
                },
                description: {
                  en: 'Nutty and golden. Drizzle on couscous or mix with honey and almonds for amlou.',
                  es: 'Sabor a avellana y color dorado. Sobre el cuscús, o con miel y almendras para hacer amlou.',
                  fr: 'Goût de noisette, couleur dorée. À verser sur le couscous ou à mélanger avec miel et amandes pour un amlou.',
                  ar: 'بنكهة البندق ولون ذهبي. يُضاف إلى الكسكس أو يُمزج بالعسل واللوز لتحضير أملو.',
                },
                howItsMade: {
                  en: 'Kernels are lightly roasted over a wood fire, then cold pressed the same day.',
                  es: 'Las almendras se tuestan ligeramente al fuego de leña y se prensan en frío el mismo día.',
                  fr: 'Les amandons sont légèrement torréfiés au feu de bois, puis pressés à froid le jour même.',
                  ar: 'تُحمّص اللوزات قليلًا على نار الحطب ثم تُعصر على البارد في اليوم نفسه.',
                },
              },
              {
                slug: 'cosmetic-argan-oil-100ml',
                category: 'cosmetics',
                priceMad: 15000,
                stock: 80,
                weightGrams: 200,
                status: 'ACTIVE',
                title: {
                  en: 'Pure cosmetic argan oil, 100 ml',
                  es: 'Aceite de argán cosmético puro, 100 ml',
                  fr: "Huile d'argan cosmétique pure, 100 ml",
                  ar: 'زيت أركان تجميلي خالص، 100 مل',
                },
                description: {
                  en: 'Unroasted, for skin and hair.',
                  es: 'Sin tostar, para la piel y el cabello.',
                  fr: 'Non torréfiée, pour la peau et les cheveux.',
                  ar: 'غير محمص، للبشرة والشعر.',
                },
                howItsMade: {
                  en: 'Cold pressed from raw kernels and filtered twice.',
                  es: 'Prensado en frío a partir de almendras crudas y filtrado dos veces.',
                  fr: 'Pressée à froid à partir d’amandons crus et filtrée deux fois.',
                  ar: 'معصور على البارد من لوزات نيئة ومُصفّى مرتين.',
                },
              },
              {
                slug: 'amlou-300g',
                category: 'food',
                priceMad: 9500,
                stock: 60,
                weightGrams: 350,
                status: 'ACTIVE',
                title: {
                  en: 'Amlou spread, 300 g',
                  es: 'Crema de amlou, 300 g',
                  fr: 'Amlou, 300 g',
                  ar: 'أملو، 300 غ',
                },
                description: {
                  en: 'Almonds, argan oil and thyme honey.',
                  es: 'Almendras, aceite de argán y miel de tomillo.',
                  fr: "Amandes, huile d'argan et miel de thym.",
                  ar: 'لوز وزيت أركان وعسل الزعتر.',
                },
                howItsMade: {
                  en: 'Stone ground in small batches.',
                  es: 'Molido a la piedra en pequeñas tandas.',
                  fr: 'Moulu à la pierre en petites quantités.',
                  ar: 'مطحون بالرحى على دفعات صغيرة.',
                },
              },
            ],
          },
        },
      },
    },
  });

  await prisma.user.create({
    data: {
      email: 'azilal@lbeldi.test',
      name: 'Youssef Ouhammou',
      role: 'COOP_OWNER',
      passwordHash,
      cooperative: {
        create: {
          slug: 'azilal-weavers',
          name: 'Coopérative Tissage Azilal',
          region: 'beni-mellal-khenifra',
          city: 'Azilal',
          foundedYear: 2012,
          memberCount: 31,
          womenLed: true,
          status: 'VERIFIED',
          verifiedAt: new Date('2026-10-15'),
          certifications: ['Artisanat du Maroc (sample)'],
          tagline: {
            en: 'Hand-knotted rugs from the High Atlas',
            es: 'Alfombras anudadas a mano del Alto Atlas',
            fr: 'Tapis noués à la main du Haut Atlas',
            ar: 'زرابي معقودة يدويًا من الأطلس الكبير',
          },
          story: {
            en: 'Each rug carries the signs of the weaver who made it. Patterns pass from mother to daughter, and every piece is signed with the weaver’s name.',
            es: 'Cada alfombra lleva los signos de la tejedora que la hizo. Los motivos pasan de madre a hija, y cada pieza va firmada con el nombre de su tejedora.',
            fr: 'Chaque tapis porte les signes de la tisserande qui l’a fait. Les motifs se transmettent de mère en fille, et chaque pièce est signée du nom de sa tisserande.',
            ar: 'تحمل كل زربية رموز النساجة التي صنعتها. تنتقل الزخارف من الأم إلى ابنتها، وكل قطعة تحمل اسم صانعتها.',
          },
          storySections: {
            create: [
              {
                position: 0,
                title: {
                  en: 'Wool from our valley',
                  es: 'Lana de nuestro valle',
                  fr: 'La laine de notre vallée',
                  ar: 'صوف من وادينا',
                },
                body: {
                  en: 'We buy wool from local herders, wash it in the river and dye it with henna, indigo and pomegranate.',
                  es: 'Compramos la lana a pastores de la zona, la lavamos en el río y la teñimos con henna, índigo y granada.',
                  fr: 'Nous achetons la laine aux bergers locaux, la lavons à la rivière et la teignons au henné, à l’indigo et à la grenade.',
                  ar: 'نشتري الصوف من الرعاة المحليين، ونغسله في النهر ونصبغه بالحناء والنيلة والرمان.',
                },
              },
            ],
          },
          products: {
            create: [
              {
                slug: 'azilal-rug-150x100',
                category: 'rugs',
                priceMad: 320000,
                stock: 3,
                weightGrams: 4500,
                status: 'ACTIVE',
                title: {
                  en: 'Azilal rug, 150 × 100 cm',
                  es: 'Alfombra Azilal, 150 × 100 cm',
                  fr: 'Tapis Azilal, 150 × 100 cm',
                  ar: 'زربية أزيلال، 150 × 100 سم',
                },
                description: {
                  en: 'Cream wool with bright abstract motifs. One of a kind.',
                  es: 'Lana crema con vivos motivos abstractos. Pieza única.',
                  fr: 'Laine écrue aux motifs abstraits colorés. Pièce unique.',
                  ar: 'صوف بلون كريمي بزخارف تجريدية زاهية. قطعة فريدة.',
                },
                howItsMade: {
                  en: 'About six weeks of knotting on a vertical loom.',
                  es: 'Unas seis semanas de anudado en un telar vertical.',
                  fr: 'Environ six semaines de nouage sur un métier vertical.',
                  ar: 'حوالي ستة أسابيع من العقد على منسج عمودي.',
                },
              },
              {
                slug: 'wool-cushion-cover',
                category: 'textiles',
                priceMad: 45000,
                stock: 15,
                weightGrams: 600,
                status: 'ACTIVE',
                title: {
                  en: 'Woven cushion cover',
                  es: 'Funda de cojín tejida',
                  fr: 'Housse de coussin tissée',
                  ar: 'غطاء وسادة منسوج',
                },
                description: {
                  en: '45 × 45 cm, naturally dyed wool.',
                  es: '45 × 45 cm, lana teñida con tintes naturales.',
                  fr: '45 × 45 cm, laine teinte naturellement.',
                  ar: '45 × 45 سم، صوف مصبوغ طبيعيًا.',
                },
                howItsMade: {
                  en: 'Flat-woven, finished by hand.',
                  es: 'Tejido plano, acabado a mano.',
                  fr: 'Tissage plat, finitions à la main.',
                  ar: 'نسج مسطح وتشطيب يدوي.',
                },
              },
            ],
          },
        },
      },
    },
  });

  await seedOrders(passwordHash);

  // A cooperative that has signed up and is waiting for the admin to verify it.
  await prisma.user.create({
    data: {
      email: 'imilchil@lbeldi.test',
      name: 'Hassan Amezzough',
      role: 'COOP_OWNER',
      passwordHash,
      cooperative: {
        create: {
          slug: 'imilchil-honey',
          name: 'Coopérative Apicole Imilchil',
          region: 'draa-tafilalet',
          city: 'Imilchil',
          foundedYear: 2018,
          memberCount: 14,
          tagline: {
            en: 'Thyme and euphorbia honey from 2,200 m',
            es: 'Miel de tomillo y euforbia a 2200 m',
            fr: "Miel de thym et d'euphorbe à 2 200 m",
            ar: 'عسل الزعتر والدغموس من علو 2200 م',
          },
          story: { fr: 'Nos ruches transhument entre les vallées selon les floraisons.' },
          products: {
            create: [
              {
                slug: 'thyme-honey-500g',
                category: 'honey',
                priceMad: 22000,
                stock: 40,
                weightGrams: 650,
                status: 'ACTIVE',
                title: {
                  en: 'Thyme honey, 500 g',
                  es: 'Miel de tomillo, 500 g',
                  fr: 'Miel de thym, 500 g',
                  ar: 'عسل الزعتر، 500 غ',
                },
              },
            ],
          },
        },
      },
    },
  });

  console.log(
    'Seeded 3 cooperatives (2 verified, 1 pending), 6 products, two months of orders and 10 accounts:',
  );
  console.log(
    '  admin@lbeldi.test, buyer@lbeldi.test, tamount@lbeldi.test, azilal@lbeldi.test, imilchil@lbeldi.test',
  );
  console.log(
    process.env.SEED_DEMO_PASSWORD
      ? '  Password: the value of SEED_DEMO_PASSWORD'
      : `  Password (random, set SEED_DEMO_PASSWORD to choose one): ${demoPassword}`,
  );
}

/** Two months of made-up sales, the same every time, so that the dashboards have something to show. */
async function seedOrders(passwordHash: string) {
  const names = ['Léa Martin', 'Youssef Alami', 'Carmen Ruiz', 'Emma Wilson', 'Salma Idrissi'];
  const cities = [
    { city: 'Lyon', country: 'FR' },
    { city: 'Rabat', country: 'MA' },
    { city: 'Sevilla', country: 'ES' },
    { city: 'Leeds', country: 'GB' },
    { city: 'Agadir', country: 'MA' },
  ];
  const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000);
  const buyers = [];
  for (const [i, name] of names.entries()) {
    const createdAt = daysAgo(58 - i * 11);
    const email = `client${i + 1}@lbeldi.test`;
    buyers.push(await prisma.user.create({ data: { email, name, passwordHash, createdAt } }));
  }
  const products = await prisma.product.findMany({ orderBy: { slug: 'asc' } });
  let number = 0;
  for (let ago = 57; ago > 0; ago--) {
    // A gentle rise towards today, with quieter and busier days.
    const orders = Math.max(0, Math.round(1.6 - ago / 40 + Math.sin(ago * 1.7)));
    for (let i = 0; i < orders; i++) {
      number += 1;
      const who = number % buyers.length;
      const product = products[(number * 3 + ago) % products.length];
      const quantity = 1 + (number % 2);
      const totalMad = product.priceMad * quantity;
      const createdAt = daysAgo(ago);
      const provider = 'mock';
      const buyerId = buyers[who].id;
      const checkout = await prisma.checkout.create({
        data: { buyerId, totalMad, provider, paymentStatus: 'SUCCEEDED', createdAt },
      });
      await prisma.order.create({
        data: {
          reference: `LB-DEMO${String(number).padStart(3, '0')}`,
          checkoutId: checkout.id,
          buyerId,
          cooperativeId: product.cooperativeId,
          status: ago > 9 ? 'DELIVERED' : ago > 4 ? 'SHIPPED' : 'PROCESSING',
          trackingNumber: ago > 4 ? `RR${100000000 + number}MA` : null,
          totalMad,
          shippingAddress: { fullName: names[who], line1: '12 rue des Oliviers', ...cities[who] },
          createdAt,
          items: {
            create: [
              {
                productId: product.id,
                title: product.title as object,
                unitPriceMad: product.priceMad,
                quantity,
              },
            ],
          },
        },
      });
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
