// Dedicated unique datasets for all 18 interactive games

export interface MillionaireQuestion {
  level: number;
  prize: string;
  questionEs: string;
  questionHy: string;
  options: [string, string, string, string];
  correctIdx: number;
  explanationEs: string;
  explanationHy: string;
}

export const MILLIONAIRE_SETS: { title: string; questions: MillionaireQuestion[] }[] = [
  {
    title: 'Edición El Camino (Set 1)',
    questions: [
      { level: 1, prize: '100 €', questionEs: '¿Cómo se titula el álbum del que habla Álvaro Soler en la entrevista?', questionHy: 'Ինչպե՞ս է կոչվում ալբոմը, որի մասին խոսում է Ալվարո Սոլերը։', options: ['El Camino', 'El Viaje', 'La Ruta', 'El Destino'], correctIdx: 0, explanationEs: 'El disco se llama «El Camino» y simboliza su etapa vital y musical.', explanationHy: 'Ալբոմը կոչվում է «El Camino» («Ճանապարհը»)։' },
      { level: 2, prize: '200 €', questionEs: '¿Qué significa la expresión «buen rollo» que aparece al inicio?', questionHy: 'Ի՞նչ է նշանակում «buen rollo» արտահայտությունը։', options: ['Buen ambiente y energía positiva', 'Mucha prisa', 'Un problema técnico', 'Un instrumento musical'], correctIdx: 0, explanationEs: '«Buen rollo» describe una atmósfera cálida y agradable.', explanationHy: 'Նշանակում է լավ մթնոլորտ և դրական էներգիա։' },
      { level: 3, prize: '300 €', questionEs: '¿Qué gran cambio personal ha transformado las prioridades de Álvaro?', questionHy: 'Անձնական ի՞նչ մեծ փոփոխություն է վերափոխել Ալվարոյի առաջնահերթությունները։', options: ['Convertirse en padre', 'Mudarse a Japón definitivamente', 'Dejar de cantar en español', 'Aprender a pilotar aviones'], correctIdx: 0, explanationEs: 'El nacimiento de su hija cambió sus prioridades de golpe.', explanationHy: 'Դստեր ծնունդը կտրուկ փոխեց նրա առաջնահերթությունները։' },
      { level: 4, prize: '500 €', questionEs: 'Según Álvaro, en fuerza e intuición las mujeres «nos dan ___ vueltas».', questionHy: 'Ըստ Ալվարոյի՝ ուժով և ինտուիցիայով կանայք մեզ «___ պտույտով» գերազանցում են։', options: ['quinientas', 'veinte', 'tres', 'diez'], correctIdx: 0, explanationEs: 'Usa la hipérbole afectuosa «nos dan quinientas vueltas» (02:24).', explanationHy: 'Գործածում է «nos dan quinientas vueltas» չափազանցությունը։' },
      { level: 5, prize: '1.000 €', questionEs: '¿Qué canción internacional cambió la vida de Álvaro junto a Jennifer López?', questionHy: 'Ո՞ր միջազգային երգը փոխեց Ալվարոյի կյանքը Ջենիֆեր Լոպեսի հետ։', options: ['El mismo sol', 'Cero', 'Apágame', 'Con calma'], correctIdx: 0, explanationEs: '«El mismo sol» le catapultó al éxito internacional.', explanationHy: '«El mismo sol» երգը նրան միջազգային հաջողություն բերեց։' },
      { level: 6, prize: '2.000 €', questionEs: '¿Qué país africano visitó Álvaro para empaparse de nuevos sonidos?', questionHy: 'Աֆրիկյան ո՞ր երկիր այցելեց Ալվարոն՝ նոր հնչյուններով ներշնչվելու համար։', options: ['Kenia', 'Marruecos', 'Egipto', 'Namibia'], correctIdx: 0, explanationEs: 'En Kenia grabaron voces locales que luego mezclaron con aire afro house.', explanationHy: 'Քենիայում ձայնագրված երգչախումբը դարձավ ալբոմի ներշնչանքը։' },
      { level: 7, prize: '4.000 €', questionEs: 'Completa la cita exacta (06:40): «Me hubiese gustado ___ nacido en el sur».', questionHy: 'Լրացրու ճշգրիտ մեջբերումը․ «Me hubiese gustado ___ nacido en el sur»։', options: ['haber', 'he', 'había', 'hubiese'], correctIdx: 0, explanationEs: 'Deseo irreal sobre el pasado con mismo sujeto → infinitivo compuesto «haber nacido».', explanationHy: 'Անցյալի անիրական ցանկություն → բարդ անորոշ «haber nacido»։' },
      { level: 8, prize: '8.000 €', questionEs: '¿Qué estilo musical menciona en 09:22: «Como si fuera ___»?', questionHy: 'Երաժշտական ո՞ր ոճն է նշում 09:22-ում․ «Como si fuera ___»։', options: ['afro house', 'heavy metal', 'ópera barroca', 'tango clásico'], correctIdx: 0, explanationEs: 'Explica que produjeron la base «como si fuera afro house».', explanationHy: 'Նշում է, որ հիմքը ստեղծեցին «կարծես afro house լիներ»։' },
      { level: 9, prize: '16.000 €', questionEs: '¿Por qué tradujo el coro de Kenia antes de usarlo en la canción?', questionHy: 'Ինչո՞ւ թարգմանեց Քենիայի երգչախմբի բառերը նախքան երգում օգտագործելը։', options: ['No vaya a ser que digan algo muy raro', 'Para cantarlo en francés', 'Porque no le gustaba el ritmo', 'Por obligación legal de televisión'], correctIdx: 0, explanationEs: 'Usa la locución preventiva «no vaya a ser que digan algo muy raro» (09:56).', explanationHy: 'Զգուշավորություն՝ «որ հանկարծ տարօրինակ բան չասեն»։' },
      { level: 10, prize: '32.000 €', questionEs: '¿Qué siente cuando escucha el audio guardado de un ser querido (12:16)?', questionHy: 'Ի՞նչ է զգում հարազատ մարդու պահպանված ձայնագրությունը լսելիս (12:16)։', options: ['Cada vez que lo escucho, está aquí conmigo', 'Prefiere borrarlo para no llorar', 'No recuerda cuándo se grabó', 'Solo lo escucha en Navidad'], correctIdx: 0, explanationEs: 'Resume la magia de la memoria sonora: «Cada vez que lo escucho, está aquí conmigo».', explanationHy: 'Ասում է՝ «Ամեն անգամ, երբ լսում եմ այն, նա այստեղ է՝ ինձ հետ»։' },
      { level: 11, prize: '64.000 €', questionEs: '¿Qué programa televisivo menciona en la pregunta «¿Estarías aquí si no hubieras pasado por…?»', questionHy: 'Ո՞ր հեռուստահաղորդումն է նշվում 21:31-ի պայմանական հարցում։', options: ['La Voz', 'Eurovisión', 'MasterChef', 'Pasapalabra'], correctIdx: 0, explanationEs: 'Analizan el impacto real de su etapa como coach en La Voz.', explanationHy: 'Խոսում են «La Voz» նախագծում նրա մասնակցության ազդեցության մասին։' },
      { level: 12, prize: '125.000 €', questionEs: '¿Cómo describe su excesiva implicación emocional con los concursantes (22:21)?', questionHy: 'Ինչպե՞ս է նկարագրում մասնակիցների հանդեպ իր չափազանց հուզական ներգրավվածությունը։', options: ['Me lo tomé muy a pecho', 'Me dio completamente igual', 'Me quedé por el camino', 'Me di una vuelta'], correctIdx: 0, explanationEs: 'Confiesa: «Me lo tomé muy a pecho».', explanationHy: 'Խոստովանում է՝ «Շատ սրտիս մոտ էի ընդունում»։' },
      { level: 13, prize: '250.000 €', questionEs: '¿Qué prioridad defiende Álvaro en 19:57?', questionHy: 'Ի՞նչ առաջնահերթություն է պաշտպանում Ալվարոն 19:57-ում։', options: ['Ser más feliz, ser menos conocido y disfrutar de la vida', 'Ser el cantante más famoso sin importar el descanso', 'Vivir conectado a redes sociales las 24 horas', 'Agradar absolutamente a todo el mundo'], correctIdx: 0, explanationEs: 'Afirma con convicción que prefiere la felicidad y la autenticidad a la fama extrema.', explanationHy: 'Նախընտրում է ավելի երջանիկ և պակաս հայտնի լինել ու վայելել կյանքը։' },
      { level: 14, prize: '500.000 €', questionEs: '¿Qué consejo da sobre la pareja en el capítulo «El equilibrio en la vida» (28:15)?', questionHy: 'Զույգի մասին ի՞նչ խորհուրդ է տալիս «Կյանքի հավասարակշռությունը» գլխում։', options: ['No olvidarse de su mujer', 'No hablar nunca de trabajo en casa', 'Viajar siempre por separado', 'Dejar la música durante cinco años'], correctIdx: 0, explanationEs: 'Recuerda cuidar la relación de pareja y no descuidar ninguno de los platos de la balanza.', explanationHy: 'Կարևորում է կնոջ մասին չմոռանալն ու երկուսով ժամանակ անցկացնելը։' },
      { level: 15, prize: '1.000.000 €', questionEs: '¿Qué actividad curiosa menciona justo al final en 29:23?', questionHy: 'Ի՞նչ անսովոր զբաղմունք է նշում հարցազրույցի ամենավերջում (29:23)։', options: ['En vez de lanzar dardos, lanzas hachas', 'En vez de tocar guitarra, toca arpa', 'En vez de correr, hace submarinismo', 'En vez de conducir, colecciona sellos'], correctIdx: 0, explanationEs: 'Cierra sonriendo con sus coches clásicos y el lanzamiento de hachas.', explanationHy: 'Ավարտում է հումորով՝ «տեգեր նետելու փոխարեն կացիններ ես նետում»։' },
    ],
  },
  {
    title: 'Edición Gramática y Español Real (Set 2)',
    questions: [
      { level: 1, prize: '100 €', questionEs: '¿Qué significa la interjección coloquial «¡Ostras!» en España?', questionHy: 'Ի՞նչ է նշանակում «¡Ostras!» խոսակցական բացականչությունը։', options: ['Sorpresa o asombro', 'Despedida formal', 'Petición de silencio', 'Aburrimiento'], correctIdx: 0, explanationEs: 'Equivale a «¡Vaya!» o «¡Caramba!».', explanationHy: 'Արտահայտում է զարմանք կամ հիացմունք։' },
      { level: 2, prize: '200 €', questionEs: '¿Qué significa «estar liado» en conversación cotidiana?', questionHy: 'Ի՞նչ է նշանակում «estar liado» արտահայտությունը։', options: ['Estar muy ocupado', 'Estar de vacaciones', 'Estar enfermo', 'Estar encantado'], correctIdx: 0, explanationEs: 'Indica tener la agenda llena de ocupaciones.', explanationHy: 'Նշանակում է շատ զբաղված լինել։' },
      { level: 3, prize: '300 €', questionEs: 'Completa: «Antes de que ___ el disco, pulimos cada detalle».', questionHy: 'Լրացրու․ «Antes de que ___ el disco…»։', options: ['saliese', 'salió', 'salía', 'saldrá'], correctIdx: 0, explanationEs: '«Antes de que» en pasado exige imperfecto de subjuntivo.', explanationHy: '«Antes de que»-ից հետո անցյալում պարտադիր է imperfecto de subjuntivo։' },
      { level: 4, prize: '500 €', questionEs: '¿Cuál es el sinónimo neutro de «currárselo»?', questionHy: 'Ո՞րն է «currárselo» բայի չեզոք հոմանիշը։', options: ['Esforzarse mucho', 'Relajarse del todo', 'Divertirse en una fiesta', 'Olvidar un compromiso'], correctIdx: 0, explanationEs: '«Currárselo» significa trabajar muy duro por algo.', explanationHy: 'Նշանակում է քրտնաջան աշխատել։' },
      { level: 5, prize: '1.000 €', questionEs: 'Completa: «Cuando su hija ___ cuatro o cinco años, hablará varios idiomas».', questionHy: 'Լրացրու․ «Cuando su hija ___ cuatro o cinco años…»։', options: ['tenga', 'tendrá', 'tiene', 'tuvo'], correctIdx: 0, explanationEs: '«Cuando» con valor futuro rige presente de subjuntivo.', explanationHy: 'Ապագայի «cuando»-ից հետո՝ ներկա ստորադասական («tenga»)։' },
      { level: 6, prize: '2.000 €', questionEs: '¿Qué pronombre completa correctamente «Ser sincero ___ mismo»?', questionHy: 'Ո՞ր դերանունն է ճիշտ՝ «Ser sincero ___ mismo»։', options: ['contigo', 'con ti', 'con tú', 'te'], correctIdx: 0, explanationEs: '«Con + ti» se funde siempre en «contigo».', explanationHy: '«Con + ti»-ն միշտ դառնում է «contigo»։' },
      { level: 7, prize: '4.000 €', questionEs: '¿Qué significa «tener una canción en bucle»?', questionHy: 'Ի՞նչ է նշանակում «tener una canción en bucle»։', options: ['Escucharla una y otra vez sin parar', 'No recordar el título', 'Cantarla muy despacio', 'Tocarla sin instrumentos'], correctIdx: 0, explanationEs: '«En bucle» equivale a repetición continua.', explanationHy: 'Նշանակում է երգը անընդհատ կրկնությամբ լսել։' },
      { level: 8, prize: '8.000 €', questionEs: '¿Qué modo verbal exige siempre la estructura «como si»?', questionHy: 'Ո՞ր եղանակն է միշտ պահանջում «como si» կառուցվածքը։', options: ['Imperfecto o pluscuamperfecto de subjuntivo', 'Presente de indicativo', 'Futuro simple', 'Presente de subjuntivo'], correctIdx: 0, explanationEs: '«Como si» expresa irrealidad y exige imperfecto o pluscuamperfecto de subjuntivo.', explanationHy: '«Como si»-ն միշտ պահանջում է անցյալ ստորադասական։' },
      { level: 9, prize: '16.000 €', questionEs: 'Elige la opción correcta: «Normal que ___ que es el disco más personal».', questionHy: 'Ընտրիր ճիշտ տարբերակը․ «Normal que ___…»։', options: ['sientas', 'sientes', 'sentirás', 'sentiste'], correctIdx: 0, explanationEs: 'Las expresiones de valoración («normal que») llevan subjuntivo.', explanationHy: 'Գնահատականի «normal que»-ից հետո դրվում է ստորադասական։' },
      { level: 10, prize: '32.000 €', questionEs: '¿Cuál es la forma negativa correcta de «Me sigue reconociendo»?', questionHy: 'Ո՞րն է «Me sigue reconociendo»-ի ճիշտ ժխտական ձևը։', options: ['Sigue sin reconocerme', 'Sigue no reconociéndome', 'No sigue reconociendo a mí', 'Sigue sin reconociéndome'], correctIdx: 0, explanationEs: 'La negación de «seguir + gerundio» es «seguir sin + infinitivo».', explanationHy: 'Ժխտական ձևն է՝ «seguir sin + անորոշ բայ»։' },
      { level: 11, prize: '64.000 €', questionEs: '¿Qué matiz tiene «Aunque igual no puedas» (27:30)?', questionHy: 'Ի՞նչ նրբերանգ ունի «Aunque igual no puedas»-ը։', options: ['Concesión hipotética con «igual» = quizá', 'Hecho pasado ya terminado', 'Obligación estricta', 'Orden directa'], correctIdx: 0, explanationEs: '«Igual» en registro coloquial equivale a «quizá/tal vez» y refuerza la hipótesis.', explanationHy: '«Igual»-ը խոսակցականում նշանակում է «գուցե», ինչը պահանջում է ստորադասական։' },
      { level: 12, prize: '125.000 €', questionEs: '¿Cuál es la diferencia clave entre «olvidar» y «olvidarse»?', questionHy: 'Ո՞րն է «olvidar» և «olvidarse» բայերի հիմնական տարբերությունը։', options: ['«Olvidarse» exige siempre la preposición «de»', '«Olvidarse» solo se usa con objetos', '«Olvidar» no existe en pasado', 'No hay diferencia sintáctica'], correctIdx: 0, explanationEs: 'Se dice «olvidar algo» pero «olvidarse DE algo/alguien».', explanationHy: '«Olvidarse» անդրադարձ բայը միշտ պահանջում է «de» նախդիրը։' },
      { level: 13, prize: '250.000 €', questionEs: '¿Qué tipo de oración es «Fueron tan buenas personas que no pasó ese momento»?', questionHy: 'Ի՞նչ տեսակի նախադասություն է «Fueron tan buenas personas que no pasó ese momento»։', options: ['Oración consecutiva', 'Oración final', 'Oración concesiva', 'Oración condicional mixta'], correctIdx: 0, explanationEs: '«Tan + adjetivo + que» expresa consecuencia real.', explanationHy: 'Հետևանքային նախադասություն է («այնքան..., որ...»)։' },
      { level: 14, prize: '500.000 €', questionEs: '¿Por qué lleva artículo «el» la expresión «El sentirte culpable» (03:05)?', questionHy: 'Ինչո՞ւ է «El sentirte culpable» արտահայտությունն ունի «el» հոդը։', options: ['Porque es un infinitivo sustantivado con valor masculino', 'Porque «culpable» es siempre masculino', 'Por error de concordancia', 'Porque va detrás de «para»'], correctIdx: 0, explanationEs: 'El infinitivo sustantivado lleva siempre artículo masculino «el».', explanationHy: 'Գոյականացված անորոշ բայը միշտ արական «el» հոդն է ստանում։' },
      { level: 15, prize: '1.000.000 €', questionEs: 'Identifica la construcción gramatical exacta de «¿Estarías aquí si no hubieras pasado por La Voz?»:', questionHy: 'Որոշիր «¿Estarías aquí si no hubieras pasado por La Voz?» նախադասության քերականական տեսակը։', options: ['Condicional mixto (condición pasada + consecuencia presente)', 'Condicional real tipo 1', 'Oración temporal de futuro', 'Pasiva refleja en pluscuamperfecto'], correctIdx: 0, explanationEs: 'Combina «si + pluscuamperfecto de subjuntivo» con «condicional simple».', explanationHy: 'Խառը պայմանական նախադասություն է (անցյալ պայման + ներկա հետևանք)։' },
    ],
  },
];

// Juego 2: Pasapalabra — Full 27-letter Spanish alphabet including Ñ
export interface RoscoItem {
  letter: string;
  mode: 'Empieza por' | 'Contiene la';
  answer: string;
  clueEs: string;
  clueHy: string;
}

export const PASAPALABRA_ROSCO: RoscoItem[] = [
  { letter: 'A', mode: 'Empieza por', answer: 'agradar', clueEs: 'Verbo que usa Álvaro al decir que no hace falta gustar o complacer a todo el mundo.', clueHy: 'Բայ, որն Ալվարոն օգտագործում է՝ ասելով, որ պարտադիր չէ բոլորին դուր գալ։' },
  { letter: 'B', mode: 'Empieza por', answer: 'bucle', clueEs: 'Repetición constante cuando escuchas una canción sin parar.', clueHy: 'Անընդհատ կրկնություն, երբ երգը լսում ես առանց դադարի։' },
  { letter: 'C', mode: 'Empieza por', answer: 'camino', clueEs: 'Título del nuevo álbum personal de Álvaro Soler («El ___»).', clueHy: 'Ալվարո Սոլերի նոր անձնական ալբոմի վերնագիրը («El ___»)։' },
  { letter: 'D', mode: 'Empieza por', answer: 'desparpajo', clueEs: 'Soltura, naturalidad y gracia espontánea sobre el escenario.', clueHy: 'Բնական անկաշկանդություն և հմայք բեմում կամ զրույցի ժամանակ։' },
  { letter: 'E', mode: 'Empieza por', answer: 'equilibrio', clueEs: 'Armonía entre la familia, la pareja y la carrera profesional.', clueHy: 'Հավասարակշռություն ընտանիքի, զույգի և կարիերայի միջև։' },
  { letter: 'F', mode: 'Empieza por', answer: 'flipar', clueEs: 'Verbo coloquial que significa asombrarse muchísimo.', clueHy: 'Խոսակցական բայ, որը նշանակում է շատ ապշել կամ զարմանալ։' },
  { letter: 'G', mode: 'Empieza por', answer: 'gira', clueEs: 'Serie de conciertos por distintas ciudades que obliga a viajar lejos de casa.', clueHy: 'Համերգային շրջագայություն տարբեր քաղաքներում։' },
  { letter: 'H', mode: 'Empieza por', answer: 'hachas', clueEs: 'Objeto sorprendente que lanzas en vez de dardos según el final de la entrevista.', clueHy: 'Անսովոր առարկա, որը տեգերի փոխարեն նետում ես հարցազրույցի վերջում։' },
  { letter: 'I', mode: 'Empieza por', answer: 'ilusión', clueEs: 'Entusiasmo y alegría anticipada («me hace mucha ___ compartirla con ella»).', clueHy: 'Ջերմ ոգևորություն և ուրախ սպասում («me hace mucha ___»)։' },
  { letter: 'J', mode: 'Empieza por', answer: 'jennifer', clueEs: 'Nombre de la estrella internacional que colaboró con Álvaro en «El mismo sol».', clueHy: 'Միջազգային աստղի անունը, ով համագործակցեց Ալվարոյի հետ «El mismo sol»-ում։' },
  { letter: 'K', mode: 'Empieza por', answer: 'kenia', clueEs: 'País africano donde se inspiró y grabó un coro espontáneo.', clueHy: 'Աֆրիկյան երկիր, որտեղ ներշնչվեց և ձայնագրեց ինքնաբուխ երգչախումբ։' },
  { letter: 'L', mode: 'Empieza por', answer: 'liado', clueEs: 'Adjetivo coloquial que significa estar muy ocupado.', clueHy: 'Խոսակցական ածական՝ շատ զբաղված լինելու իմաստով։' },
  { letter: 'M', mode: 'Empieza por', answer: 'molar', clueEs: 'Verbo informal español que equivale a gustar muchísimo.', clueHy: 'Իսպանական խոսակցական բայ՝ «շատ դուր գալ» իմաստով։' },
  { letter: 'N', mode: 'Empieza por', answer: 'nacido', clueEs: 'Participio de nacer en «Me hubiese gustado haber ___ en el sur».', clueHy: '«Ծնվել» բայի դերբայը «Me hubiese gustado haber ___ en el sur» նախադասության մեջ։' },
  { letter: 'Ñ', mode: 'Contiene la', answer: 'añoranza', clueEs: 'Sentimiento de nostalgia o recuerdo afectuoso hacia alguien ausente (o también «soñar» / «cariño» — contiene Ñ: palabra «cariño» también válida, aquí: «cariño»).', clueHy: 'Սեր ու քնքշանք (պարունակում է Ñ տառը՝ «cariño»)։' },
  { letter: 'O', mode: 'Empieza por', answer: 'ostras', clueEs: 'Interjección coloquial española para expresar sorpresa o admiración.', clueHy: 'Իսպանական խոսակցական բացականչություն՝ զարմանք արտահայտելու համար։' },
  { letter: 'P', mode: 'Empieza por', answer: 'paternidad', clueEs: 'Experiencia de ser padre que cambia las prioridades de golpe.', clueHy: 'Հայրություն, որը միանգամից փոխում է կյանքի առաջնահերթությունները։' },
  { letter: 'Q', mode: 'Empieza por', answer: 'quinientas', clueEs: 'Número hiperbólico en «las mujeres nos dan ___ vueltas».', clueHy: 'Թիվ, որն Ալվարոն օգտագործում է «nos dan ___ vueltas» արտահայտության մեջ։' },
  { letter: 'R', mode: 'Empieza por', answer: 'regalo', clueEs: 'Canción del álbum y palabra con la que define crecer con varios idiomas.', clueHy: 'Ալբոմի երգերից մեկը և «նվեր» բառը։' },
  { letter: 'S', mode: 'Empieza por', answer: 'sincero', clueEs: 'Adjetivo clave en el consejo «ser ___ contigo mismo».', clueHy: '«Անկեղծ» ածականը «ser ___ contigo mismo» խորհրդում։' },
  { letter: 'T', mode: 'Empieza por', answer: 'tal cual', clueEs: 'Expresión coloquial de dos palabras que significa «exactamente así».', clueHy: 'Երկու բառից կազմված խոսակցական արտահայտություն՝ «հենց այդպես»։' },
  { letter: 'U', mode: 'Empieza por', answer: 'universal', clueEs: 'Adjetivo con el que Álvaro define la música como idioma sin fronteras.', clueHy: 'Ածական, որով Ալվարոն բնորոշում է երաժշտությունը՝ որպես համամարդկային լեզու։' },
  { letter: 'V', mode: 'Empieza por', answer: 'voz', clueEs: 'Programa televisivo muy famoso en el que participó Álvaro («La ___»).', clueHy: 'Հայտնի հեռուստահաղորդում, որին մասնակցել է Ալվարոն («La ___»)։' },
  { letter: 'W', mode: 'Contiene la', answer: 'whatsapp', clueEs: 'Aplicación donde los amigos se pasan audios y vídeos grabados en viajes.', clueHy: 'Հավելված, որով ընկերները միմյանց ուղարկում են ձայնագրություններ և տեսանյութեր։' },
  { letter: 'X', mode: 'Contiene la', answer: 'éxito', clueEs: 'Triunfo profesional que Álvaro contrasta con la felicidad personal.', clueHy: 'Մասնագիտական հաջողություն, որն Ալվարոն համեմատում է երջանկության հետ։' },
  { letter: 'Y', mode: 'Empieza por', answer: 'yendo', clueEs: 'Gerundio irregular de ir en «le está ___ súper bien».', clueHy: '«Ir» բայի անկանոն դերբայը «le está ___ súper bien» նախադասության մեջ։' },
  { letter: 'Z', mode: 'Contiene la', answer: 'destrozado', clueEs: 'Adjetivo coloquial que significa extremadamente cansado por no dormir.', clueHy: 'Խոսակցական ածական՝ անքնությունից ուժասպառ լինելու իմաստով։' },
];
// Fix Ñ answer to match clean unambiguous clue
PASAPALABRA_ROSCO[14] = {
  letter: 'Ñ',
  mode: 'Contiene la',
  answer: 'cariño',
  clueEs: 'Afecto cálido que recibe Álvaro del público y que desea devolver con música.',
  clueHy: 'Ջերմ սեր ու համակրանք, որն Ալվարոն ստանում է հանդիսատեսից։',
};

// Juego 3: La ruleta de palabras
export interface WheelPhrase {
  category: 'Familia' | 'Música' | 'Fama' | 'Emociones' | 'Gramática' | 'Expresiones coloquiales';
  phrase: string;
  translationHy: string;
  hintEs: string;
}

export const WHEEL_PHRASES: WheelPhrase[] = [
  { category: 'Familia', phrase: 'NO OLVIDARSE DE SU MUJER', translationHy: 'Չմոռանալ իր կնոջ մասին', hintEs: 'Consejo del capítulo 15 sobre el equilibrio en pareja.' },
  { category: 'Familia', phrase: 'CUANDO TENGA CUATRO ANOS', translationHy: 'Երբ դառնա չորս տարեկան', hintEs: 'Hablando de los idiomas de su hija.' },
  { category: 'Familia', phrase: 'NOS DAN QUINIENTAS VUELTAS', translationHy: 'Մեզ հինգ հարյուր անգամ գերազանցում են', hintEs: 'Elogio a las madres en el capítulo 2.' },
  { category: 'Música', phrase: 'COMO SI FUERA AFRO HOUSE', translationHy: 'Կարծես afro house լիներ', hintEs: 'Estilo rítmico inspirado en Kenia.' },
  { category: 'Música', phrase: 'SE TE DA BIEN ESA CANCION', translationHy: 'Այդ երգը քեզ մոտ լավ է ստացվում', hintEs: 'Elogio musical en el capítulo 4.' },
  { category: 'Música', phrase: 'CANCIONES POR EL CAMINO', translationHy: 'Ճանապարհին մնացած երգեր', hintEs: 'Descartes durante la creación del álbum.' },
  { category: 'Fama', phrase: 'PREFIERO SER MAS FELIZ', translationHy: 'Նախընտրում եմ ավելի երջանիկ լինել', hintEs: 'Prioridad frente a ser demasiado conocido.' },
  { category: 'Fama', phrase: 'NO HACE FALTA AGRADAR', translationHy: 'Պարտադիր չէ բոլորին դուր գալ', hintEs: 'Aprendizaje sobre las redes sociales.' },
  { category: 'Fama', phrase: 'ME SIGUE RECONOCIENDO', translationHy: 'Շարունակում է ինձ ճանաչել', hintEs: 'Efecto duradero de su paso por La Voz.' },
  { category: 'Emociones', phrase: 'ME LO TOME MUY A PECHO', translationHy: 'Շատ սրտիս մոտ ընդունեցի', hintEs: 'Implicación emocional en televisión.' },
  { category: 'Emociones', phrase: 'EL SENTIRTE CULPABLE', translationHy: 'Մեղավոր զգալը', hintEs: 'Sensación al viajar lejos de su familia.' },
  { category: 'Emociones', phrase: 'SER SINCERO CONTIGO MISMO', translationHy: 'Ինքդ քեզ հետ անկեղծ լինել', hintEs: 'Clave de la felicidad en el capítulo 10.' },
  { category: 'Gramática', phrase: 'ANTES DE QUE SALIESE', translationHy: 'Մինչ դուրս գալը', hintEs: 'Locución temporal con imperfecto de subjuntivo.' },
  { category: 'Gramática', phrase: 'AUNQUE IGUAL NO PUEDAS', translationHy: 'Թեև գուցե չկարողանաս', hintEs: 'Concesiva hipotética sobre el móvil.' },
  { category: 'Gramática', phrase: 'DA IGUAL CON QUIEN ESTE', translationHy: 'Կապ չունի՝ ում հետ եմ', hintEs: 'Indiferencia abierta con subjuntivo.' },
  { category: 'Expresiones coloquiales', phrase: 'DE CURRARMELO TODOS LOS DIAS', translationHy: 'Ամեն օր քրտնաջան աշխատելուց', hintEs: 'Esfuerzo diario detrás del éxito.' },
  { category: 'Expresiones coloquiales', phrase: 'ME LO PASO MUY BIEN', translationHy: 'Շատ լավ ժամանակ եմ անցկացնում', hintEs: 'Disfrutar en el estudio de grabación.' },
  { category: 'Expresiones coloquiales', phrase: 'EN VEZ DE LANZAR DARDOS', translationHy: 'Տեգեր նետելու փոխարեն', hintEs: 'Afición divertida del último minuto.' },
];

// Juego 4: Detective gramatical
export interface DetectiveCase {
  id: string;
  level: number;
  title: string;
  buggySentence: string;
  wrongSegment: string;
  correctedSegment: string;
  options: string[];
  correctIdx: number;
  reasonOptions: string[];
  correctReasonIdx: number;
  explanationHy: string;
}

export const DETECTIVE_CASES: DetectiveCase[] = [
  { id: 'd1', level: 1, title: 'Caso 01 — Futuro infiltrado', buggySentence: 'Ya veremos cuando llegará el momento de hacer una pausa.', wrongSegment: 'llegará', correctedSegment: 'llegue', options: ['llegue', 'llegó', 'llegaría', 'llegaba'], correctIdx: 0, reasonOptions: ['Tras «cuando» con sentido futuro se usa presente de subjuntivo.', 'Porque «llegar» no tiene futuro.', 'Porque es una orden.'], correctReasonIdx: 0, explanationHy: 'Ապագայի իմաստով «cuando»-ից հետո միշտ ներկա ստորադասական է։' },
  { id: 'd2', level: 1, title: 'Caso 02 — Pronombres invertidos', buggySentence: 'De lejos se nota que te se da muy bien esta canción.', wrongSegment: 'te se da', correctedSegment: 'se te da', options: ['se te da', 'se lo da', 'te lo da', 'se te dan'], correctIdx: 0, reasonOptions: ['El clítico «se» siempre va delante de «me/te/le/nos».', 'Porque el sujeto es plural.', 'Porque «dar» es reflexivo puro.'], correctReasonIdx: 0, explanationHy: '«Se»-ն միշտ նախորդում է մյուս դերանուններին՝ «se te da»։' },
  { id: 'd3', level: 2, title: 'Caso 03 — El sospechoso «como si»', buggySentence: 'Empezamos a producir la base como si es afro house.', wrongSegment: 'es', correctedSegment: 'fuera', options: ['fuera', 'sea', 'será', 'era'], correctIdx: 0, reasonOptions: ['«Como si» rige siempre imperfecto o pluscuamperfecto de subjuntivo.', 'Porque es una frase afirmativa.', 'Porque habla del futuro.'], correctReasonIdx: 0, explanationHy: '«Como si»-ից հետո պարտադիր է imperfecto de subjuntivo («fuera»)։' },
  { id: 'd4', level: 2, title: 'Caso 04 — Antes del estreno', buggySentence: 'Antes de que salió el disco trabajamos meses puliendo detalles.', wrongSegment: 'salió', correctedSegment: 'saliese', options: ['saliese', 'salía', 'salga', 'saldrá'], correctIdx: 0, reasonOptions: ['«Antes de que» exige subjuntivo; en pasado, imperfecto de subjuntivo.', 'Porque el disco es plural.', 'Porque «salir» es regular.'], correctReasonIdx: 0, explanationHy: 'Անցյալում «antes de que»-ն պահանջում է անցյալ ստորադասական։' },
  { id: 'd5', level: 3, title: 'Caso 05 — Preposición desaparecida', buggySentence: 'Para mantener el equilibrio hay que no olvidarse su mujer.', wrongSegment: 'olvidarse su mujer', correctedSegment: 'olvidarse de su mujer', options: ['olvidarse de su mujer', 'olvidarse a su mujer', 'olvidarse con su mujer', 'olvidarse en su mujer'], correctIdx: 0, reasonOptions: ['La forma pronominal «olvidarse» siempre exige la preposición «de».', 'Porque toda persona lleva «de».', 'Porque es negativo.'], correctReasonIdx: 0, explanationHy: '«Olvidarse» անդրադարձ բայը միշտ պահանջում է «de» նախդիրը։' },
  { id: 'd6', level: 3, title: 'Caso 06 — Trampa en el condicional', buggySentence: '¿Estarías aquí si no pasarías por La Voz?', wrongSegment: 'pasarías', correctedSegment: 'hubieras pasado', options: ['hubieras pasado', 'pasaste', 'pases', 'habrías pasado'], correctIdx: 0, reasonOptions: ['Tras «si» condicional irreal del pasado va pluscuamperfecto de subjuntivo, nunca condicional.', 'Porque «estarías» es pasado.', 'Porque es una pregunta.'], correctReasonIdx: 0, explanationHy: 'Պայմանական «si»-ից հետո երբեք condicional չի դրվում։' },
  { id: 'd7', level: 4, title: 'Caso 07 — Precaución en Kenia', buggySentence: 'Tradujeron la letra, no vaya a ser que dicen algo raro.', wrongSegment: 'dicen', correctedSegment: 'digan', options: ['digan', 'dirán', 'dijeron', 'decían'], correctIdx: 0, reasonOptions: ['«No vaya a ser que» expresa prevención y exige subjuntivo.', 'Porque es una certeza absoluta.', 'Porque el sujeto es singular.'], correctReasonIdx: 0, explanationHy: '«No vaya a ser que»-ն միշտ պահանջում է ստորադասական։' },
  { id: 'd8', level: 4, title: 'Caso 08 — Error de duración', buggySentence: 'Cuando llevas un montón de tiempo hacer lo mismo, necesitas un cambio.', wrongSegment: 'hacer', correctedSegment: 'haciendo', options: ['haciendo', 'hecho', 'haces', 'a hacer'], correctIdx: 0, reasonOptions: ['«Llevar + tiempo» se construye con gerundio para acciones continuas.', 'Porque «tiempo» es masculino.', 'Porque va detrás de «cuando».'], correctReasonIdx: 0, explanationHy: '«Llevar + ժամանակ»-ից հետո դրվում է gerundio («haciendo»)։' },
  { id: 'd9', level: 5, title: 'Caso 09 — El pronombre con «con»', buggySentence: 'Lo más importante es ser sincero con tú mismo.', wrongSegment: 'con tú', correctedSegment: 'contigo', options: ['contigo', 'con ti', 'te', 'consigo'], correctIdx: 0, reasonOptions: ['«Con + ti» se fusiona obligatoriamente en «contigo».', 'Porque «sincero» exige «contigo».', 'Porque es 3.ª persona.'], correctReasonIdx: 0, explanationHy: '«Con + ti»-ն պարտադիր դառնում է «contigo»։' },
  { id: 'd10', level: 5, title: 'Caso 10 — Gerundio prohibido', buggySentence: 'En vez de lanzando dardos, probamos a lanzar hachas.', wrongSegment: 'lanzando', correctedSegment: 'lanzar', options: ['lanzar', 'lanzas', 'lanzado', 'lances'], correctIdx: 0, reasonOptions: ['Después de la preposición «de» en «en vez de» siempre va infinitivo.', 'Porque «dardos» es plural.', 'Porque es un hábito pasado.'], correctReasonIdx: 0, explanationHy: '«En vez de»-ից հետո միշտ անորոշ բայ է դրվում։' },
];

// Juego 5: Escape Room — El estudio musical (6 interactive studio rooms/objects)
export interface EscapeStation {
  id: string;
  objectName: string;
  objectNameHy: string;
  rewardKey: string;
  challengeType: string;
  riddleEs: string;
  riddleHy: string;
  options: string[];
  correctIdx: number;
  clueEs: string;
  codeDigit: string;
}

export const ESCAPE_STATIONS: EscapeStation[] = [
  { id: 'es1', objectName: 'Guitarra acústica', objectNameHy: 'Ակուստիկ կիթառ', rewardKey: 'Púa dorada', challengeType: 'Subjuntivo temporal', riddleEs: 'En la tapa de la guitarra falta una nota: «Ya veremos cuándo ___ el momento».', riddleHy: 'Կիթառի վրա բաց է մնացել մեկ բառ․ «Ya veremos cuándo ___ el momento»։', options: ['llegue', 'llegará', 'llegó', 'llegaba'], correctIdx: 0, clueEs: 'Futuro + cuando + presente de subjuntivo.', codeDigit: '4' },
  { id: 'es2', objectName: 'Mesa de mezclas', objectNameHy: 'Միքշերային վահանակ', rewardKey: 'Tarjeta de sonido', challengeType: 'Kenia y comparación irreal', riddleEs: 'Ajusta el canal de Kenia: «Produjeron la base como si ___ afro house».', riddleHy: 'Կարգավորիր Քենիայի ալիքը․ «como si ___ afro house»։', options: ['fuera', 'es', 'sea', 'será'], correctIdx: 0, clueEs: '«Como si» siempre activa imperfecto de subjuntivo.', codeDigit: '8' },
  { id: 'es3', objectName: 'Micrófono vintage', objectNameHy: 'Վինտաժ խոսափող', rewardKey: 'Cinta maestra', challengeType: 'Expresión coloquial', riddleEs: 'Para activar el micrófono identifica qué expresión significa «esforzarse muchísimo todos los días»:', riddleHy: 'Խոսափողը միացնելու համար ընտրիր «ամեն օր քրտնաջան աշխատել» արտահայտությունը։', options: ['Currárselo', 'Colarse', 'Flipar', 'Agradar'], correctIdx: 0, clueEs: 'Aparece en el minuto 16:46.', codeDigit: '2' },
  { id: 'es4', objectName: 'Vinilo de «El Camino»', objectNameHy: '«El Camino» վինիլ', rewardKey: 'Aguja de oro', challengeType: 'Condicional mixto', riddleEs: 'Gira el vinilo completando la pregunta de La Voz: «¿___ aquí si no hubieras pasado por La Voz?»', riddleHy: 'Լրացրու «La Voz»-ի հարցը․ «¿___ aquí si no hubieras pasado por La Voz?»', options: ['Estarías', 'Estuvieras', 'Estás', 'Estuviste'], correctIdx: 0, clueEs: 'Consecuencia presente = condicional simple.', codeDigit: '7' },
  { id: 'es5', objectName: 'Libreta de letras', objectNameHy: 'Երգերի տետր', rewardKey: 'Llave del estudio', challengeType: 'Prevención en subjuntivo', riddleEs: 'Descifra el margen de la libreta: «Lo tradujo bien, no vaya a ser que ___ algo muy raro».', riddleHy: 'Վերծանիր տետրի գրառումը․ «no vaya a ser que ___ algo muy raro»։', options: ['digan', 'dicen', 'dirán', 'decían'], correctIdx: 0, clueEs: '«No vaya a ser que» rige presente de subjuntivo.', codeDigit: '1' },
  { id: 'es6', objectName: 'Puerta de salida', objectNameHy: 'Ելքի դուռ', rewardKey: 'Libertad musical', challengeType: 'Frase final de equilibrio', riddleEs: 'Último candado para salir del estudio: «En vez de ___ dardos, lanzas hachas».', riddleHy: 'Վերջին կողպեքը․ «En vez de ___ dardos, lanzas hachas»։', options: ['lanzar', 'lanzando', 'lanzas', 'lanzado'], correctIdx: 0, clueEs: 'Tras «en vez de» siempre va infinitivo.', codeDigit: '9' },
];

// Juego 6: Memory (5 modes)
export interface MemoryPair {
  id: string;
  left: string;
  right: string;
}

export const MEMORY_MODES: Record<string, { label: string; pairs: MemoryPair[] }> = {
  palabra_armenio: {
    label: 'Español — Armenio',
    pairs: [
      { id: 'm1', left: 'Desparpajo', right: 'Անկաշկանդություն' },
      { id: 'm2', left: 'Hacer ilusión', right: 'Ոգևորել / ուրախացնել' },
      { id: 'm3', left: 'Empaparse', right: 'Խորությամբ ներծծվել' },
      { id: 'm4', left: 'Currárselo', right: 'Քրտնաջան աշխատել' },
      { id: 'm5', left: 'Equilibrio', right: 'Հավասարակշռություն' },
      { id: 'm6', left: 'Congeniar', right: 'Լեզու գտնել' },
    ],
  },
  expresion_significado: {
    label: 'Expresión — Significado',
    pairs: [
      { id: 'm7', left: 'Estar destrozado', right: 'Estar completamente agotado' },
      { id: 'm8', left: 'Estar liado', right: 'Estar muy ocupado' },
      { id: 'm9', left: 'Flipar', right: 'Asombrarse muchísimo' },
      { id: 'm10', left: 'Molar', right: 'Gustar mucho, ser genial' },
      { id: 'm11', left: 'Tomarse a pecho', right: 'Afectarse demasiado' },
      { id: 'm12', left: 'Darse una vuelta', right: 'Salir a pasear o despejarse' },
    ],
  },
  frase_gramatica: {
    label: 'Frase — Gramática',
    pairs: [
      { id: 'm13', left: 'Cuando llegue el momento', right: 'Cuando + Subjuntivo futuro' },
      { id: 'm14', left: 'Como si fuera afro house', right: 'Como si + Imp. subjuntivo' },
      { id: 'm15', left: 'Antes de que saliese', right: 'Antes de que + Subjuntivo' },
      { id: 'm16', left: 'Me sigue reconociendo', right: 'Seguir + gerundio' },
      { id: 'm17', left: 'En vez de lanzar dardos', right: 'En vez de + infinitivo' },
      { id: 'm18', left: 'No olvidarse de su mujer', right: 'Verbo pronominal + DE' },
    ],
  },
  pregunta_respuesta: {
    label: 'Pregunta — Respuesta',
    pairs: [
      { id: 'm19', left: '¿Dónde grabó el coro?', right: 'En su viaje a Kenia' },
      { id: 'm20', left: '¿Con quién cantó «El mismo sol»?', right: 'Con Jennifer López' },
      { id: 'm21', left: '¿Qué programa le dio exposición?', right: 'La Voz' },
      { id: 'm22', left: '¿Qué coches le encantan?', right: 'Los coches clásicos' },
      { id: 'm23', left: '¿Qué prefiere sobre la fama?', right: 'Ser más feliz y disfrutar' },
      { id: 'm24', left: '¿Qué deja fuera del dormitorio?', right: 'El teléfono móvil' },
    ],
  },
  sinonimos: {
    label: 'Sinónimos',
    pairs: [
      { id: 'm25', left: 'Tal cual', right: 'Exactamente así' },
      { id: 'm26', left: 'Por suerte', right: 'Afortunadamente' },
      { id: 'm27', left: 'Cuadrar', right: 'Encajar' },
      { id: 'm28', left: 'Cautivado', right: 'Fascinado' },
      { id: 'm29', left: 'Cabreado', right: 'Enfadado' },
      { id: 'm30', left: 'Qué heavy', right: 'Qué fuerte' },
    ],
  },
};

// Juego 7: La máquina del tiempo
export interface TimeMachineItem {
  id: string;
  baseSentence: string;
  targetTense: 'Presente' | 'Pretérito perfecto' | 'Pretérito indefinido' | 'Pretérito imperfecto' | 'Pluscuamperfecto' | 'Futuro simple' | 'Condicional' | 'Subjuntivo';
  instructionEs: string;
  instructionHy: string;
  options: string[];
  correctIdx: number;
  explanationEs: string;
}

export const TIME_MACHINE_ITEMS: TimeMachineItem[] = [
  { id: 'tm1', baseSentence: 'Álvaro compone canciones muy personales.', targetTense: 'Pretérito perfecto', instructionEs: 'Viaja al pasado reciente («esta semana»):', instructionHy: 'Տեղափոխիր մոտ անցյալ («այս շաբաթ»)․', options: ['Álvaro ha compuesto canciones muy personales.', 'Álvaro compuso canciones muy personales.', 'Álvaro componía canciones muy personales.', 'Álvaro había compuesto canciones muy personales.'], correctIdx: 0, explanationEs: 'El participio irregular de «componer» es «compuesto».' },
  { id: 'tm2', baseSentence: 'Las canciones se lanzan con anterioridad.', targetTense: 'Pluscuamperfecto', instructionEs: 'Viaja a un pasado anterior al lanzamiento del disco:', instructionHy: 'Տեղափոխիր վաղակատար անցյալ (մինչ ալբոմի թողարկումը)․', options: ['Las canciones ya se habían lanzado con anterioridad.', 'Las canciones ya se han lanzado con anterioridad.', 'Las canciones se lanzaban con anterioridad.', 'Las canciones se lanzarán con anterioridad.'], correctIdx: 0, explanationEs: 'Pluscuamperfecto: había/habían + participio.' },
  { id: 'tm3', baseSentence: 'Cuando llego a casa, desconecto del móvil.', targetTense: 'Futuro simple', instructionEs: 'Viaja a esta noche (principal en futuro):', instructionHy: 'Տեղափոխիր ապառնի ժամանակ․', options: ['Cuando llegue a casa, desconectaré del móvil.', 'Cuando llegaré a casa, desconectaré del móvil.', 'Cuando llegaba a casa, desconecté del móvil.', 'Cuando llegué a casa, desconectaré del móvil.'], correctIdx: 0, explanationEs: 'Cuando + subjuntivo («llegue») + futuro simple («desconectaré»).' },
  { id: 'tm4', baseSentence: 'Me lo paso muy bien en el estudio.', targetTense: 'Pretérito indefinido', instructionEs: 'Viaja a ayer por la tarde:', instructionHy: 'Տեղափոխիր երեկ երեկո (ավարտված անցյալ)․', options: ['Me lo pasé muy bien en el estudio.', 'Me lo pasaba muy bien en el estudio.', 'Me lo he pasado muy bien en el estudio.', 'Me lo pasaré muy bien en el estudio.'], correctIdx: 0, explanationEs: 'Acción puntual terminada ayer → indefinido («me lo pasé»).' },
  { id: 'tm5', baseSentence: 'Toco con mis amigos en salas pequeñas.', targetTense: 'Pretérito imperfecto', instructionEs: 'Viaja a tus comienzos habituales de juventud:', instructionHy: 'Տեղափոխիր երիտասարդության սովորական անցյալ (imperfecto)․', options: ['Tocaba con mis amigos en salas pequeñas.', 'Toqué con mis amigos en salas pequeñas.', 'He tocado con mis amigos en salas pequeñas.', 'Tocaría con mis amigos en salas pequeñas.'], correctIdx: 0, explanationEs: 'Hábito repetido en el pasado → imperfecto («tocaba»).' },
  { id: 'tm6', baseSentence: 'Prefiero una vida tranquila y feliz.', targetTense: 'Condicional', instructionEs: 'Viaja al plano hipotético («en tu lugar»):', instructionHy: 'Տեղափոխիր պայմանական եղանակ (քո փոխարեն)․', options: ['Preferiría una vida tranquila y feliz.', 'Prefería una vida tranquila y feliz.', 'Preferí una vida tranquila y feliz.', 'Prefiera una vida tranquila y feliz.'], correctIdx: 0, explanationEs: 'Condicional simple de «preferir» → «preferiría».' },
  { id: 'tm7', baseSentence: 'Su hija tiene cinco años.', targetTense: 'Subjuntivo', instructionEs: 'Intégralo en «Cuando… hablará varios idiomas»:', instructionHy: 'Տեղադրիր «Cuando…» ապագա ժամանակի նախադասության մեջ․', options: ['Cuando su hija tenga cinco años, hablará varios idiomas.', 'Cuando su hija tendrá cinco años, hablará varios idiomas.', 'Cuando su hija tuvo cinco años, hablará varios idiomas.', 'Cuando su hija tenía cinco años, hablará varios idiomas.'], correctIdx: 0, explanationEs: 'Presente de subjuntivo irregular de «tener» → «tenga».' },
  { id: 'tm8', baseSentence: 'Cada vez que escuchaba ese audio, sonreía.', targetTense: 'Presente', instructionEs: 'Tráelo a tu experiencia viva de hoy:', instructionHy: 'Տեղափոխիր ներկա ժամանակ․', options: ['Cada vez que escucho ese audio, sonrío.', 'Cada vez que escuche ese audio, sonreiré.', 'Cada vez que escuché ese audio, sonreí.', 'Cada vez que había escuchado ese audio, sonreía.'], correctIdx: 0, explanationEs: 'Hábito real vigente hoy → presente de indicativo.' },
];

// Juego 8: El desafío del subjuntivo (9 distinct levels)
export interface SubjuntivoChallenge {
  levelName: string;
  levelHy: string;
  sentenceEs: string;
  options: string[];
  correctIdx: number;
  ruleEs: string;
  ruleHy: string;
  completionStarter: string;
}

export const SUBJUNTIVO_LEVELS: SubjuntivoChallenge[] = [
  { levelName: 'Deseos', levelHy: 'Ցանկություններ', sentenceEs: 'Álvaro quería que los concursantes ___ en sus conciertos.', options: ['cantasen', 'cantaron', 'cantan', 'cantarán'], correctIdx: 0, ruleEs: 'Verbo de deseo en pasado + cambio de sujeto → imperfecto de subjuntivo.', ruleHy: 'Անցյալում ցանկության բայից հետո՝ imperfecto de subjuntivo։', completionStarter: 'Ojalá este año yo…' },
  { levelName: 'Emociones', levelHy: 'Զգացմունքներ', sentenceEs: 'Me hace mucha ilusión que mi hija ___ estas letras algún día.', options: ['entienda', 'entiende', 'entenderá', 'entendió'], correctIdx: 0, ruleEs: 'Sentimiento/emoción con sujetos distintos → subjuntivo.', ruleHy: 'Զգացմունքային կառույց տարբեր ենթականերով → ստորադասական։', completionStarter: 'Me alegra muchísimo que…' },
  { levelName: 'Valoraciones', levelHy: 'Գնահատականներ', sentenceEs: 'Normal que ___ que este es tu disco más personal.', options: ['sientas', 'sientes', 'sentirás', 'sentiste'], correctIdx: 0, ruleEs: '«(Es) normal que» es valoración subjetiva → subjuntivo.', ruleHy: '«Normal que» գնահատականը պահանջում է ստորադասական։', completionStarter: 'Es lógico que un artista…' },
  { levelName: 'Dudas', levelHy: 'Կասկածներ', sentenceEs: 'No creo que la fama ___ automáticamente la felicidad.', options: ['garantice', 'garantiza', 'garantizará', 'garantizó'], correctIdx: 0, ruleEs: 'Verbo de pensamiento negado («no creer que») → subjuntivo.', ruleHy: 'Ժխտված «no creer que»-ն պահանջում է ստորադասական։', completionStarter: 'No creo que las redes sociales…' },
  { levelName: 'Oraciones temporales', levelHy: 'Ժամանակի նախադասություններ', sentenceEs: 'Ya veremos qué pasa cuando ___ el momento.', options: ['llegue', 'llegará', 'llega', 'llegó'], correctIdx: 0, ruleEs: '«Cuando» con referencia futura exige presente de subjuntivo.', ruleHy: 'Ապագայի «cuando»-ից հետո՝ ներկա ստորադասական։', completionStarter: 'Cuando domine el español…' },
  { levelName: 'Condicionales', levelHy: 'Պայմանական նախադասություններ', sentenceEs: '¿Estarías aquí si no ___ pasado por La Voz?', options: ['hubieras', 'habrías', 'habías', 'has'], correctIdx: 0, ruleEs: 'Condición irreal pasada tras «si» → pluscuamperfecto de subjuntivo.', ruleHy: 'Անցյալի անիրական պայման → pluscuamperfecto de subjuntivo։', completionStarter: 'Si hubiera nacido en España…' },
  { levelName: 'Como si', levelHy: '«Կարծես» (Como si)', sentenceEs: 'La canción sonaba como si ___ afro house.', options: ['fuera', 'sea', 'es', 'será'], correctIdx: 0, ruleEs: '«Como si» rige siempre imperfecto o pluscuamperfecto de subjuntivo.', ruleHy: '«Como si»-ից հետո միշտ անցյալ ստորադասական է։', completionStarter: 'Habla español como si…' },
  { levelName: 'Aunque', levelHy: '«Թեև / թեկուզ» (Aunque)', sentenceEs: 'Intenta dejar el móvil fuera, aunque igual no ___ del todo.', options: ['puedas', 'puedes', 'podrás', 'podías'], correctIdx: 0, ruleEs: '«Aunque» con matiz hipotético o incierto exige subjuntivo.', ruleHy: 'Ենթադրական «aunque»-ից հետո՝ ստորադասական։', completionStarter: 'Seguiré practicando aunque…' },
  { levelName: 'Antes de que', levelHy: '«Մինչ» (Antes de que)', sentenceEs: 'Pulieron cada arreglo antes de que ___ el disco.', options: ['saliese', 'salió', 'salía', 'saldrá'], correctIdx: 0, ruleEs: '«Antes de que» lleva SIEMPRE subjuntivo (en pasado, imperfecto).', ruleHy: '«Antes de que»-ից հետո միշտ ստորադասական է։', completionStarter: 'Quiero escuchar el disco antes de que…' },
];

// Juego 9: Construye la frase (scrambled original quotes)
export interface ScrambleItem {
  id: string;
  difficulty: 'Simple' | 'Compleja';
  words: string[];
  translationHy: string;
  timecode: string;
}

export const SCRAMBLE_ITEMS: ScrambleItem[] = [
  { id: 'sc1', difficulty: 'Simple', words: ['Ya', 'veremos', 'cuándo', 'llegue', 'el', 'momento'], translationHy: 'Կտեսնենք, երբ պահը գա', timecode: '01:59' },
  { id: 'sc2', difficulty: 'Simple', words: ['Se', 'te', 'da', 'bien', 'esa', 'canción'], translationHy: 'Այդ երգը քեզ մոտ լավ է ստացվում', timecode: '06:48' },
  { id: 'sc3', difficulty: 'Simple', words: ['No', 'me', 'sale', 'escribir', 'una', 'canción'], translationHy: 'Ինձ մոտ չի ստացվում երգ գրել', timecode: '11:46' },
  { id: 'sc4', difficulty: 'Simple', words: ['Me', 'lo', 'tomé', 'muy', 'a', 'pecho'], translationHy: 'Շատ սրտիս մոտ ընդունեցի', timecode: '22:21' },
  { id: 'sc5', difficulty: 'Simple', words: ['Da', 'igual', 'con', 'quién', 'esté'], translationHy: 'Կապ չունի՝ ում հետ եմ', timecode: '19:06' },
  { id: 'sc6', difficulty: 'Simple', words: ['En', 'vez', 'de', 'lanzar', 'dardos', 'lanzas', 'hachas'], translationHy: 'Տեգեր նետելու փոխարեն կացիններ ես նետում', timecode: '29:23' },
  { id: 'sc7', difficulty: 'Compleja', words: ['Me', 'hubiese', 'gustado', 'haber', 'nacido', 'en', 'el', 'sur'], translationHy: 'Կցանկանայի ծնված լինել հարավում', timecode: '06:40' },
  { id: 'sc8', difficulty: 'Compleja', words: ['No', 'vaya', 'a', 'ser', 'que', 'digan', 'algo', 'muy', 'raro'], translationHy: 'Որ հանկարծ մի շատ տարօրինակ բան չասեն', timecode: '09:56' },
  { id: 'sc9', difficulty: 'Compleja', words: ['No', 'hace', 'falta', 'agradar', 'a', 'todo', 'el', 'mundo'], translationHy: 'Պարտադիր չէ բոլորին դուր գալ', timecode: '26:47' },
  { id: 'sc10', difficulty: 'Compleja', words: ['Cada', 'vez', 'que', 'lo', 'escucho', 'está', 'aquí', 'conmigo'], translationHy: 'Ամեն անգամ այն լսելիս նա այստեղ է՝ ինձ հետ', timecode: '12:16' },
  { id: 'sc11', difficulty: 'Compleja', words: ['Era', 'cuestión', 'de', 'tiempo', 'que', 'pasase', 'algo', 'así'], translationHy: 'Ժամանակի հարց էր, որ նման բան պատահեր', timecode: '14:30' },
  { id: 'sc12', difficulty: 'Compleja', words: ['Prefiero', 'ser', 'más', 'feliz', 'y', 'ser', 'menos', 'conocido'], translationHy: 'Նախընտրում եմ ավելի երջանիկ և պակաս հայտնի լինել', timecode: '19:57' },
];

// Juego 11: ¿Qué dijo Álvaro? (video clip challenge)
export interface ClipQuizItem {
  id: string;
  startSec: number;
  endSec: number;
  timecode: string;
  correctPhrase: string;
  translationHy: string;
  options: string[];
}

export const CLIP_QUIZ_ITEMS: ClipQuizItem[] = [
  { id: 'cq1', startSec: 143, endSec: 162, timecode: '02:24', correctPhrase: 'Nos dan quinientas vueltas', translationHy: 'Մեզ հինգ հարյուր անգամ գերազանցում են', options: ['Nos dan quinientas vueltas', 'Nos dan cincuenta vueltas', 'Se dan una vuelta', 'Le damos muchas vueltas'] },
  { id: 'cq2', startSec: 278, endSec: 285, timecode: '04:39', correctPhrase: 'Antes de que saliese el disco', translationHy: 'Մինչ ալբոմի դուրս գալը', options: ['Antes de que saliese el disco', 'Después de que salió el disco', 'Cuando saldrá el disco', 'Sin que saliese el disco'] },
  { id: 'cq3', startSec: 542, endSec: 562, timecode: '09:03', correctPhrase: 'Que me pase el audio del vídeo que grabó', translationHy: 'Որ ինձ ուղարկի իր նկարած տեսանյութի աուդիոն', options: ['Que me pase el audio del vídeo que grabó', 'Que me borre el vídeo que grabó', 'Que me cante el audio del viaje', 'Que me envíe la foto del estudio'] },
  { id: 'cq4', startSec: 752, endSec: 760, timecode: '12:33', correctPhrase: 'Normal que sientas que es el disco más personal', translationHy: 'Բնական է, որ զգում ես՝ սա ամենաանձնական ալբոմն է', options: ['Normal que sientas que es el disco más personal', 'Raro que pienses que es el disco más corto', 'Seguro que sabes que es el disco más rápido', 'Mejor que digas que es el primer disco'] },
  { id: 'cq5', startSec: 1131, endSec: 1146, timecode: '18:52', correctPhrase: 'Me lo paso muy bien', translationHy: 'Շատ լավ ժամանակ եմ անցկացնում', options: ['Me lo paso muy bien', 'Me lo tomo muy a pecho', 'Me queda muy lejos', 'Me cuesta mucho tiempo'] },
  { id: 'cq6', startSec: 1649, endSec: 1678, timecode: '27:30', correctPhrase: 'Aunque igual no puedas', translationHy: 'Թեև գուցե չկարողանաս', options: ['Aunque igual no puedas', 'Porque siempre puedes', 'Cuando nunca podías', 'Antes de que puedas'] },
];

// Juego 12: Batalla de opiniones
export interface DebateTopic {
  id: string;
  statementEs: string;
  statementHy: string;
  proCards: string[];
  contraCards: string[];
  usefulConnectors: string[];
}

export const DEBATE_TOPICS: DebateTopic[] = [
  {
    id: 'db1',
    statementEs: 'La felicidad es más importante que la fama.',
    statementHy: 'Երջանկությունն ավելի կարևոր է, քան հայտնիությունը։',
    proCards: ['La fama pasa rápido, pero la paz interior y la familia permanecen.', 'Como dice Álvaro, preferir ser menos conocido da más libertad cotidiana.'],
    contraCards: ['La fama permite llevar tu arte a millones de personas y financiar proyectos soñados.', 'El reconocimiento público puede producir gran satisfacción personal.'],
    usefulConnectors: ['Desde mi punto de vista…', 'Sin embargo, conviene recordar que…', 'Estoy cien por cien de acuerdo en que…', 'Aunque entiendo tu postura…'],
  },
  {
    id: 'db2',
    statementEs: 'Las redes sociales hacen más daño que bien.',
    statementHy: 'Սոցիալական ցանցերն ավելի շատ վնաս են տալիս, քան օգուտ։',
    proCards: ['Un solo comentario negativo puede pesar más que noventa y nueve elogios.', 'Generan ansiedad, comparación constante y dificultad para desconectar.'],
    contraCards: ['Permiten a artistas y estudiantes conectar con culturas de todo el mundo.', 'Bien usadas, son una ventana extraordinaria para aprender idiomas y descubrir música.'],
    usefulConnectors: ['Por un lado… por otro lado…', 'No hace falta renunciar a ellas, sino…', 'El problema surge cuando te pasas con…', 'En conclusión…'],
  },
  {
    id: 'db3',
    statementEs: 'El dinero no garantiza la felicidad.',
    statementHy: 'Փողը չի երաշխավորում երջանկությունը։',
    proCards: ['El dinero no compra tiempo con tus hijos, salud mental ni amistades verdaderas.', 'Muchas personas exitosas viven con un estrés de locos.'],
    contraCards: ['La estabilidad económica reduce preocupaciones y da libertad para elegir proyectos.', 'Permite viajar, formarse y cuidar mejor a la familia.'],
    usefulConnectors: ['Es cierto que…, pero…', 'A partir de cierto nivel…', 'Lo que de verdad importa es…', 'Da igual cuánto tengas si…'],
  },
  {
    id: 'db4',
    statementEs: 'La creatividad necesita libertad total, sin presiones.',
    statementHy: 'Ստեղծագործականությանը լիակատար ազատություն է պետք՝ առանց ճնշման։',
    proCards: ['Cuando te lo pasas bien y no sientes presión, las melodías fluyen solas.', 'El bloqueo creativo empeora cuando te obligas a producir.'],
    contraCards: ['Las fechas límite y los retos ayudan a concentrarse y pulir una obra.', 'La disciplina diaria («currárselo») convierte una idea suelta en un disco real.'],
    usefulConnectors: ['Me da la impresión de que…', 'En vez de oponer libertad y disciplina…', 'Normal que algunos necesiten…', 'Tal cual lo veo…'],
  },
  {
    id: 'db5',
    statementEs: 'No debemos intentar agradar a todo el mundo.',
    statementHy: 'Մենք չպետք է փորձենք բոլորին դուր գալ։',
    proCards: ['Intentar complacer a todos te hace perder tu autenticidad.', 'Ser sincero contigo mismo atrae a las personas adecuadas.'],
    contraCards: ['Escuchar a los demás con empatía ayuda a convivir y mejorar tu trabajo.', 'Ignorar toda crítica puede volvernos cerrados o indiferentes.'],
    usefulConnectors: ['No hace falta que…', 'Hay que distinguir entre…', 'Si te lo tomas todo a pecho…', 'Al fin y al cabo…'],
  },
];

// Juego 13: Adivina la expresión
export interface GuessExpressionItem {
  id: string;
  situationEs: string;
  situationHy: string;
  options: string[];
  correctIdx: number;
  explanationEs: string;
}

export const GUESS_EXPRESSION_ITEMS: GuessExpressionItem[] = [
  { id: 'ge1', situationEs: 'Llevas tres noches durmiendo apenas cuatro horas y hoy no puedes ni levantarte del sofá.', situationHy: 'Երեք գիշեր է՝ ընդամենը չորս ժամ ես քնում, և այսօր ուժ չունես բազմոցից վեր կենալու։', options: ['Estoy destrozado', 'Estoy a tope', 'Me hago ilusión', 'Me cuelo'], correctIdx: 0, explanationEs: '«Estar destrozado» expresa agotamiento físico extremo.' },
  { id: 'ge2', situationEs: 'Te llaman de repente para cantar en el escenario con tu artista favorito y no te lo puedes creer.', situationHy: 'Հանկարծ զանգում են և առաջարկում երգել քո ամենասիրելի արտիստի հետ․ չես հավատում աչքերիդ։', options: ['¡Estoy flipando!', 'Estoy cabreado', 'No me cuadra', 'Me quedo por el camino'], correctIdx: 0, explanationEs: '«Flipar» refleja asombro y entusiasmo máximo.' },
  { id: 'ge3', situationEs: 'Desde el lunes escuchas exactamente la misma canción treinta veces al día.', situationHy: 'Երկուշաբթիից ի վեր օրական երեսուն անգամ նույն երգն ես լսում։', options: ['Tengo esa canción en bucle', 'Le doy quinientas vueltas', 'Me doy una vuelta', 'Me la tomo a pecho'], correctIdx: 0, explanationEs: '«Tener una canción en bucle» = escucharla repetidamente.' },
  { id: 'ge4', situationEs: 'Un compañero comenta un pequeño fallo y tú te pasas tres días triste pensando solo en eso.', situationHy: 'Գործընկերդ մի փոքր սխալ է նշում, և դու երեք օր տխուր մտածում ես միայն դրա մասին։', options: ['Te lo has tomado muy a pecho', 'Te lo has pasado bomba', 'Te lo has currado', 'Te has empapado'], correctIdx: 0, explanationEs: '«Tomarse algo a pecho» = dejar que te afecte demasiado.' },
  { id: 'ge5', situationEs: 'Has estudiado español cada día durante meses y por fin apruebas el nivel C1.', situationHy: 'Ամիսներ շարունակ ամեն օր իսպաներեն ես պարապել և վերջապես հանձնում ես C1 մակարդակը։', options: ['Te lo has currado muchísimo', 'Te has colado', 'Has estado cabreado', 'Te has quedado atrás'], correctIdx: 0, explanationEs: '«Currárselo» celebra el esfuerzo constante y bien hecho.' },
  { id: 'ge6', situationEs: 'Llegas a un curso nuevo y desde el primer minuto todos se ríen, ayudan y se sienten cómodos.', situationHy: 'Մտնում ես նոր խումբ, և առաջին րոպեից բոլորը ջերմ են, ժպտում են ու օգնում։', options: ['Hay muy buen rollo', 'Es un estrés de locos', 'Qué heavy', 'De un día para otro'], correctIdx: 0, explanationEs: '«Buen rollo» describe un ambiente cálido y positivo.' },
  { id: 'ge7', situationEs: 'Viajas a Sevilla y pasas todo el mes escuchando flamenco, hablando con vecinos y probando cada plato.', situationHy: 'Մեկնում ես Սևիլյա և ամբողջ ամիս խորությամբ ծանոթանում տեղական երաժշտությանն ու մշակույթին։', options: ['Te empapas de la cultura local', 'Te pasas con la cultura', 'Te olvidas de todo', 'Te cuelas en la cultura'], correctIdx: 0, explanationEs: '«Empaparse de algo» significa absorber intensamente una cultura.' },
  { id: 'ge8', situationEs: 'Alguien intenta entrar primero en la fila del cine sin esperar como los demás.', situationHy: 'Ինչ-որ մեկը փորձում է առանց հերթ սպասելու առաջինը մտնել կինոթատրոն։', options: ['Está intentando colarse', 'Está congeniando', 'Está cuadrando', 'Está molando'], correctIdx: 0, explanationEs: '«Colarse» = adelantarse sin respetar la fila.' },
];

// Juego 14: El camino del éxito — 40-space board game
export type BoardSpaceType =
  | 'Inicio'
  | 'Gramática'
  | 'Traducción'
  | 'Auditiva'
  | 'Conversación'
  | 'Entrevista'
  | 'Acertijo'
  | 'Sinónimos'
  | 'Corrección'
  | 'Bonus (+2)'
  | 'Turno extra'
  | 'Pierde turno'
  | 'Reto especial'
  | 'Meta';

export interface BoardSpace {
  index: number;
  type: BoardSpaceType;
  promptEs: string;
  promptHy: string;
  options?: string[];
  correctIdx?: number;
}

const BOARD_TYPES: BoardSpaceType[] = [
  'Inicio', 'Gramática', 'Traducción', 'Entrevista', 'Bonus (+2)', 'Sinónimos', 'Corrección', 'Conversación',
  'Auditiva', 'Acertijo', 'Turno extra', 'Gramática', 'Traducción', 'Entrevista', 'Pierde turno', 'Sinónimos',
  'Corrección', 'Reto especial', 'Gramática', 'Conversación', 'Bonus (+2)', 'Traducción', 'Entrevista', 'Acertijo',
  'Auditiva', 'Sinónimos', 'Corrección', 'Turno extra', 'Gramática', 'Conversación', 'Pierde turno', 'Traducción',
  'Entrevista', 'Reto especial', 'Sinónimos', 'Gramática', 'Corrección', 'Acertijo', 'Conversación', 'Meta',
];

const BOARD_QUESTIONS: Record<string, { promptEs: string; promptHy: string; options?: string[]; correctIdx?: number }[]> = {
  Gramática: [
    { promptEs: 'Completa: «Ya veremos cuándo ___ el momento».', promptHy: 'Լրացրու․ «Ya veremos cuándo ___ el momento»։', options: ['llegue', 'llegará', 'llega'], correctIdx: 0 },
    { promptEs: 'Completa: «Antes de que ___ el disco».', promptHy: 'Լրացրու․ «Antes de que ___ el disco»։', options: ['saliese', 'salió', 'saldrá'], correctIdx: 0 },
    { promptEs: 'Completa: «Como si ___ afro house».', promptHy: 'Լրացրու․ «Como si ___ afro house»։', options: ['fuera', 'es', 'sea'], correctIdx: 0 },
    { promptEs: 'Completa: «No vaya a ser que ___ algo raro».', promptHy: 'Լրացրու․ «No vaya a ser que ___ algo raro»։', options: ['digan', 'dicen', 'dirán'], correctIdx: 0 },
    { promptEs: 'Completa: «Normal que ___ que es personal».', promptHy: 'Լրացրու․ «Normal que ___ que es personal»։', options: ['sientas', 'sientes', 'sentiste'], correctIdx: 0 },
  ],
  Traducción: [
    { promptEs: '¿Cómo se dice en español «հենց այդպես»?', promptHy: 'Ինչպե՞ս է իսպաներեն՝ «հենց այդպես»։', options: ['Tal cual', 'De lejos', 'Por suerte'], correctIdx: 0 },
    { promptEs: '¿Cómo se dice «մեկ օրում / հանկարծակի»?', promptHy: 'Ինչպե՞ս է իսպաներեն՝ «մեկ օրում»։', options: ['De un día para otro', 'A partir de ahí', 'En vez de'], correctIdx: 0 },
    { promptEs: '¿Cómo se dice «սրտին մոտ ընդունել»?', promptHy: 'Ինչպե՞ս է իսպաներեն՝ «սրտին մոտ ընդունել»։', options: ['Tomarse algo a pecho', 'Pasárselo bien', 'Dar igual'], correctIdx: 0 },
    { promptEs: '¿Cómo se dice «զբոսնել / մի պտույտ գալ»?', promptHy: 'Ինչպե՞ս է իսպաներեն՝ «զբոսնել»։', options: ['Darse una vuelta', 'Darle vueltas', 'Colarse'], correctIdx: 0 },
  ],
  Entrevista: [
    { promptEs: '¿En qué país grabó Álvaro un coro espontáneo?', promptHy: 'Ո՞ր երկրում ձայնագրեց ինքնաբուխ երգչախումբը։', options: ['Kenia', 'Brasil', 'Japón'], correctIdx: 0 },
    { promptEs: '¿Con qué estrella cantó «El mismo sol»?', promptHy: 'Ո՞ր աստղի հետ երգեց «El mismo sol»-ը։', options: ['Jennifer López', 'Shakira', 'Rosalía'], correctIdx: 0 },
    { promptEs: '¿Qué afición de motor le apasiona?', promptHy: 'Մեքենաների ի՞նչ հոբբի ունի Ալվարոն։', options: ['Coches clásicos', 'Motos de nieve', 'Barcos'], correctIdx: 0 },
    { promptEs: '¿Qué programa televisivo menciona en el capítulo 11?', promptHy: 'Ո՞ր հեռուստահաղորդումն է նշում 11-րդ գլխում։', options: ['La Voz', 'Gran Hermano', 'El Hormiguero'], correctIdx: 0 },
  ],
  Sinónimos: [
    { promptEs: 'Sinónimo neutro de «estar destrozado»:', promptHy: '«Estar destrozado»-ի չեզոք հոմանիշը․', options: ['Estar agotado', 'Estar contento', 'Estar tranquilo'], correctIdx: 0 },
    { promptEs: 'Sinónimo neutro de «molar»:', promptHy: '«Molar»-ի չեզոք հոմանիշը․', options: ['Gustar mucho', 'Aburrir', 'Enfadar'], correctIdx: 0 },
    { promptEs: 'Sinónimo neutro de «estar liado»:', promptHy: '«Estar liado»-ի չեզոք հոմանիշը․', options: ['Estar muy ocupado', 'Estar libre', 'Estar dormido'], correctIdx: 0 },
    { promptEs: 'Sinónimo neutro de «cabreado»:', promptHy: '«Cabreado»-ի չեզոք հոմանիշը․', options: ['Enfadado', 'Sorprendido', 'Orgulloso'], correctIdx: 0 },
  ],
  Corrección: [
    { promptEs: 'Elige la frase SIN errores:', promptHy: 'Ընտրիր ԱՌԱՆՑ սխալի նախադասությունը․', options: ['Se me da bien cantar.', 'Me se da bien cantar.', 'Se me dan bien cantar.'], correctIdx: 0 },
    { promptEs: 'Elige la frase SIN errores:', promptHy: 'Ընտրիր ԱՌԱՆՑ սխալի նախադասությունը․', options: ['Ser sincero contigo mismo.', 'Ser sincero con tú mismo.', 'Ser sincero con ti mismo.'], correctIdx: 0 },
    { promptEs: 'Elige la frase SIN errores:', promptHy: 'Ընտրիր ԱՌԱՆՑ սխալի նախադասությունը․', options: ['A ver si eres sincero.', 'Haber si eres sincero.', 'A ver si seas sincero.'], correctIdx: 0 },
    { promptEs: 'Elige la frase SIN errores:', promptHy: 'Ընտրիր ԱՌԱՆՑ սխալի նախադասությունը․', options: ['No olvidarse de su mujer.', 'No olvidarse su mujer.', 'No olvidarse a su mujer.'], correctIdx: 0 },
  ],
  Auditiva: [
    { promptEs: 'Escucha y completa: «Me hubiese gustado haber nacido en el ___».', promptHy: 'Լրացրու․ «Me hubiese gustado haber nacido en el ___»։', options: ['sur', 'norte', 'oeste'], correctIdx: 0 },
    { promptEs: 'Escucha y completa: «No hace falta ___ a todo el mundo».', promptHy: 'Լրացրու․ «No hace falta ___ a todo el mundo»։', options: ['agradar', 'hablar', 'llamar'], correctIdx: 0 },
  ],
  Acertijo: [
    { promptEs: 'Acertijo: No son dardos, tienen filo y Álvaro los lanza para desconectar. ¿Qué son?', promptHy: 'Հանելուկ․ տեգեր չեն, սուր են, և Ալվարոն նետում է դրանք։ Ի՞նչ են։', options: ['Hachas', 'Discos', 'Llaves'], correctIdx: 0 },
    { promptEs: 'Acertijo: Empieza por D y significa naturalidad y gracia al hablar o cantar.', promptHy: 'Հանելուկ․ սկսվում է D տառով և նշանակում է բնական անկաշկանդություն։', options: ['Desparpajo', 'Duelo', 'Dardo'], correctIdx: 0 },
    { promptEs: 'Acertijo: Cuando escuchas una canción veinte veces seguidas la tienes en…', promptHy: 'Հանելուկ․ երբ երգը քսան անգամ անընդհատ լսում ես, այն ունես…', options: ['bucle', 'balanza', 'pausa'], correctIdx: 0 },
  ],
  Conversación: [
    { promptEs: 'Reto oral (15 s): Di en voz alta una cosa que te hace mucha ilusión este año.', promptHy: 'Բանավոր առաջադրանք․ բարձրաձայն ասա մի բան, որն այս տարի քեզ շատ է ոգևորում։' },
    { promptEs: 'Reto oral (15 s): Responde: ¿Prefieres ser más feliz o más famoso? ¿Por qué?', promptHy: 'Բանավոր առաջադրանք․ նախընտրո՞ւմ ես ավելի երջանիկ, թե՞ ավելի հայտնի լինել։' },
    { promptEs: 'Reto oral (15 s): Da un consejo a alguien que usa demasiado el móvil por la noche.', promptHy: 'Բանավոր առաջադրանք․ խորհուրդ տուր գիշերը հեռախոս շատ օգտագործողին։' },
    { promptEs: 'Reto oral (15 s): Crea una frase con «Aunque igual no puedas…».', promptHy: 'Բանավոր առաջադրանք․ կազմիր նախադասություն «Aunque igual no puedas…» սկզբով։' },
  ],
  'Reto especial': [
    { promptEs: '¡Reto especial! Formula en voz alta una frase condicional mixta («Si no hubiera…, hoy…»).', promptHy: 'Հատուկ մարտահրավեր․ կազմիր խառը պայմանական նախադասություն («Si no hubiera…, hoy…»)։' },
    { promptEs: '¡Reto especial! Usa DOS expresiones coloquiales de Álvaro en una misma frase.', promptHy: 'Հատուկ մարտահրավեր․ նույն նախադասության մեջ օգտագործիր Ալվարոյի ԵՐԿՈՒ արտահայտություն։' },
  ],
};

export const BOARD_SPACES: BoardSpace[] = BOARD_TYPES.map((type, idx) => {
  if (type === 'Inicio') return { index: idx, type, promptEs: 'Salida de «El Camino». ¡Tira el dado!', promptHy: '«El Camino»-ի մեկնարկը։ Նետիր զառը։' };
  if (type === 'Meta') return { index: idx, type, promptEs: '¡Llegaste a la meta de El Camino!', promptHy: 'Դու հասար «El Camino»-ի ավարտին։' };
  if (type === 'Bonus (+2)') return { index: idx, type, promptEs: '¡Buen rollo! Avanzas 2 casillas extra.', promptHy: 'Հրաշալի է։ Առաջ ես անցնում 2 լրացուցիչ վանդակ։' };
  if (type === 'Turno extra') return { index: idx, type, promptEs: '¡Estás a tope! Tienes un lanzamiento adicional.', promptHy: 'Լրիվ թափի մեջ ես։ Ստանում ես լրացուցիչ քայլ։' };
  if (type === 'Pierde turno') return { index: idx, type, promptEs: 'Desconexión digital obligatoria: pierdes el próximo turno.', promptHy: 'Թվային դադար․ բաց ես թողնում հաջորդ քայլը։' };
  const bank = BOARD_QUESTIONS[type] || BOARD_QUESTIONS.Gramática;
  const q = bank[idx % bank.length];
  return { index: idx, type, ...q };
});

// Juego 15: Reto de 60 segundos (35 rapid-fire items across 5 categories)
export interface SprintQuestion {
  category: 'Vocabulario' | 'Gramática' | 'Comprensión' | 'Expresiones' | 'Traducción';
  q: string;
  options: string[];
  correctIdx: number;
}

export const SPRINT_QUESTIONS: SprintQuestion[] = [
  { category: 'Vocabulario', q: '¿Qué significa «pulir» un álbum?', options: ['Perfeccionar detalles', 'Romperlo', 'Olvidarlo'], correctIdx: 0 },
  { category: 'Vocabulario', q: '¿Qué es el «repertorio» de un cantante?', options: ['Su conjunto de canciones', 'Su guitarra', 'Su ciudad natal'], correctIdx: 0 },
  { category: 'Vocabulario', q: '«Sin filtros» significa…', options: ['Con total franqueza', 'Sin sonido', 'Sin público'], correctIdx: 0 },
  { category: 'Vocabulario', q: '¿Qué significa «compaginar»?', options: ['Combinar dos tareas', 'Abandonar', 'Repetir'], correctIdx: 0 },
  { category: 'Vocabulario', q: 'Un «elogio» es…', options: ['Un comentario de admiración', 'Un insulto', 'Un descanso'], correctIdx: 0 },
  { category: 'Vocabulario', q: '«Desenvolverse» en un idioma significa…', options: ['Manejarse con soltura', 'No hablar nada', 'Escribir mal'], correctIdx: 0 },
  { category: 'Vocabulario', q: '«Dar apuro» significa…', options: ['Dar vergüenza o incomodidad', 'Dar alegría', 'Dar sueño'], correctIdx: 0 },
  { category: 'Gramática', q: 'Cuando ___ cinco años, hablará tres idiomas.', options: ['tenga', 'tendrá', 'tiene'], correctIdx: 0 },
  { category: 'Gramática', q: 'Antes de que ___ el disco.', options: ['saliese', 'salió', 'saldrá'], correctIdx: 0 },
  { category: 'Gramática', q: 'Como si ___ afro house.', options: ['fuera', 'es', 'sea'], correctIdx: 0 },
  { category: 'Gramática', q: 'No vaya a ser que ___ algo raro.', options: ['digan', 'dicen', 'dirán'], correctIdx: 0 },
  { category: 'Gramática', q: 'Normal que ___ que es personal.', options: ['sientas', 'sientes', 'sentirás'], correctIdx: 0 },
  { category: 'Gramática', q: 'Ser sincero ___ mismo.', options: ['contigo', 'con tú', 'con ti'], correctIdx: 0 },
  { category: 'Gramática', q: 'En vez de ___ dardos, lanzas hachas.', options: ['lanzar', 'lanzando', 'lanzas'], correctIdx: 0 },
  { category: 'Comprensión', q: '¿Qué país inspiró el ritmo afro house?', options: ['Kenia', 'México', 'Noruega'], correctIdx: 0 },
  { category: 'Comprensión', q: '¿Con qué estrella colaboró en «El mismo sol»?', options: ['Jennifer López', 'Madonna', 'Beyoncé'], correctIdx: 0 },
  { category: 'Comprensión', q: '¿Qué programa televisivo le dio exposición?', options: ['La Voz', 'Operación Triunfo', 'Factor X'], correctIdx: 0 },
  { category: 'Comprensión', q: '¿Qué vehículos le apasionan fuera del escenario?', options: ['Coches clásicos', 'Aviones', 'Submarinos'], correctIdx: 0 },
  { category: 'Comprensión', q: '¿Dónde intenta dejar el móvil al dormir?', options: ['Fuera de la habitación', 'Debajo de la almohada', 'Con el volumen al máximo'], correctIdx: 0 },
  { category: 'Comprensión', q: '¿Qué prefiere Álvaro frente a ser más conocido?', options: ['Ser más feliz y disfrutar', 'Trabajar sin descanso', 'No dar conciertos'], correctIdx: 0 },
  { category: 'Comprensión', q: '¿Cómo reaccionaron los amigos de su grupo?', options: ['Le apoyaron con generosidad', 'Se enfadaron para siempre', 'Nunca más hablaron'], correctIdx: 0 },
  { category: 'Expresiones', q: '«Estar destrozado» equivale a…', options: ['Estar agotado', 'Estar enfadado', 'Estar aburrido'], correctIdx: 0 },
  { category: 'Expresiones', q: '«Flipar» significa…', options: ['Asombrarse muchísimo', 'Dormirse', 'Quejarse'], correctIdx: 0 },
  { category: 'Expresiones', q: '«Estar a tope» significa…', options: ['Al máximo de actividad', 'Sin energía', 'De vacaciones'], correctIdx: 0 },
  { category: 'Expresiones', q: '«Currárselo» equivale a…', options: ['Esforzarse mucho', 'Copiar', 'Descansar'], correctIdx: 0 },
  { category: 'Expresiones', q: '«Molar» significa…', options: ['Gustar mucho', 'Molestar', 'Costar caro'], correctIdx: 0 },
  { category: 'Expresiones', q: '«Colarse» significa…', options: ['Saltarse la fila', 'Llegar tarde', 'Cantar alto'], correctIdx: 0 },
  { category: 'Expresiones', q: '«Qué heavy» expresa…', options: ['Impacto o asombro fuerte', 'Aburrimiento', 'Alegría suave'], correctIdx: 0 },
  { category: 'Traducción', q: '«Բարեբախտաբար» en español:', options: ['Por suerte', 'Tal cual', 'De lejos'], correctIdx: 0 },
  { category: 'Traducción', q: '«Ոչինչ չի պատահի» en español:', options: ['No pasa nada', 'Da igual', 'Qué heavy'], correctIdx: 0 },
  { category: 'Traducción', q: '«Հարյուր տոկոսով» en español:', options: ['Cien por cien', 'De golpe', 'Sin prisas'], correctIdx: 0 },
  { category: 'Traducción', q: '«Լավ մթնոլորտ» en español:', options: ['Buen rollo', 'Un estrés de locos', 'Mal apuro'], correctIdx: 0 },
  { category: 'Traducción', q: '«Ոգևորել / ուրախացնել» en español:', options: ['Hacer ilusión', 'Tomarse a pecho', 'Pasarse con'], correctIdx: 0 },
  { category: 'Traducción', q: '«Զբոսնել / մի պտույտ գալ» en español:', options: ['Darse una vuelta', 'Darle vueltas', 'Quedarse atrás'], correctIdx: 0 },
  { category: 'Traducción', q: '«Դուր գալ / հաճոյանալ» en español:', options: ['Agradar', 'Soltar', 'Pulir'], correctIdx: 0 },
];

// Juego 16: La canción misteriosa (all 7 songs from the interview)
export interface SongMystery {
  id: string;
  title: string;
  cluesEs: [string, string, string];
  clueHy: string;
  factEs: string;
}

export const MYSTERY_SONGS: SongMystery[] = [
  { id: 'sg1', title: 'Apágame', cluesEs: ['Su título es un imperativo con pronombre («apagar + me»).', 'En el capítulo 4 representa la necesidad de desconectar del ruido exterior.', 'Forma parte del repertorio comentado de «El Camino».'], clueHy: 'Վերնագիրը հրամայական բայ է՝ աղմուկից անջատվելու իմաստով։', factEs: '«Apágame» conecta directamente con el deseo de bajar el volumen al estrés cotidiano.' },
  { id: 'sg2', title: 'Te imaginaba', cluesEs: ['El verbo del título está en pretérito imperfecto de indicativo.', 'Tiene un significado muy tierno vinculado a la espera y la paternidad.', 'A Álvaro le hace mucha ilusión compartir este tipo de canciones con su hija.'], clueHy: 'Վերնագիրը անկատար անցյալով է և կապված է սպասման ու հայրության հետ։', factEs: '«Te imaginaba» refleja la emoción íntima de soñar con la llegada de un ser querido.' },
  { id: 'sg3', title: 'Regalo', cluesEs: ['Su título es un sustantivo masculino de seis letras.', 'En la entrevista también usa esta misma palabra para describir los idiomas y la vida familiar.', 'Es una de las canciones más afectivas de «El Camino».'], clueHy: 'Վերնագիրը նշանակում է «նվեր» և շատ ջերմ երգ է ալբոմում։', factEs: '«Regalo» celebra con gratitud las cosas valiosas que llegan a la vida.' },
  { id: 'sg4', title: 'Lo que pasó, pasó', cluesEs: ['Su título repite el mismo verbo en pretérito indefinido.', 'Habla de mirar hacia delante y aceptar el pasado sin quedarse atrapado.', 'Mucha gente le escribe diciendo que la tiene en bucle todo el día.'], clueHy: 'Վերնագրում նույն անցյալ բայը կրկնվում է երկու անգամ․ մարդիկ այն լսում են անընդհատ։', factEs: '«Lo que pasó, pasó» invita a soltar el pasado con energía positiva.' },
  { id: 'sg5', title: 'Con calma', cluesEs: ['Su título es una locución de modo que contrasta con «un estrés de locos».', 'Aporta frescura y ritmo tranquilo al repertorio de «El Camino».', 'También recuerda cómo le gusta charlar en la entrevista: sin prisas.'], clueHy: 'Վերնագիրը նշանակում է «հանգիստ / առանց շտապելու»։', factEs: '«Con calma» transmite el mensaje de disfrutar el proceso sin acelerar.' },
  { id: 'sg6', title: 'Cero', cluesEs: ['Su título es un número de cuatro letras.', 'Simboliza volver a empezar desde el principio con frescura.', 'Aparece junto a «Con calma» en el recorrido del capítulo 4.'], clueHy: 'Վերնագիրը չորս տառանոց թիվ է, որը խորհրդանշում է նոր սկիզբ։', factEs: '«Cero» evoca el valor de reiniciar una etapa con autenticidad.' },
  { id: 'sg7', title: 'El mismo sol', cluesEs: ['Fue el gran éxito internacional que cambió su vida de un día para otro.', 'Le llevó a colaborar con Jennifer López.', 'Su título evoca luz, unión y música sin fronteras.'], clueHy: 'Միջազգային մեծ հիթ, որը փոխեց նրա կյանքը և տարավ Ջենիֆեր Լոպեսի հետ համագործակցության։', factEs: '«El mismo sol» catapultó a Álvaro Soler a las listas de todo el mundo.' },
];

// Juego 17: El psicólogo de las palabras
export interface PsychologistCase {
  id: string;
  patientName: string;
  situationEs: string;
  situationHy: string;
  requiredGrammar: string;
  exampleStarter: string;
  sampleResponseEs: string;
  keywords: string[];
}

export const PSYCHOLOGIST_CASES: PsychologistCase[] = [
  { id: 'ps1', patientName: 'Lucía (músico joven)', situationEs: '«He leído noventa comentarios preciosos sobre mi canción, pero uno solo decía que canto mal y llevo dos días fatal».', situationHy: '«Իննսուն գովեստ եմ կարդացել, բայց մի բացասական մեկնաբանության պատճառով երկու օր է՝ վատ եմ զգում»։', requiredGrammar: 'No hace falta + infinitivo / No te tomes a pecho', exampleStarter: 'Lucía, no te lo tomes a pecho porque no hace falta…', sampleResponseEs: 'Lucía, normal que te duela al principio, pero no te lo tomes tan a pecho: no hace falta agradar a todo el mundo.', keywords: ['no hace falta', 'pecho', 'agradar', 'normal'] },
  { id: 'ps2', patientName: 'Mateo (padre primerizo)', situationEs: '«Me han ofrecido un viaje de trabajo de cuatro días y me siento fatal por dejar a mi esposa y a nuestro bebé en casa».', situationHy: '«Չորսօրյա գործուղման պետք է մեկնեմ և շատ մեղավոր եմ զգում՝ ընտանիքիս տանը թողնելու համար»։', requiredGrammar: 'Normal que + subjuntivo / A partir de ahí', exampleStarter: 'Es totalmente normal que te sientas…', sampleResponseEs: 'Mateo, es normal que sientas culpa al viajar, pero no pasa nada si organizáis bien el regreso y no te olvidas de cuidar a tu pareja.', keywords: ['normal que', 'culpa', 'pareja', 'pasa nada'] },
  { id: 'ps3', patientName: 'Ani (estudiante de español)', situationEs: '«Llevo semanas intentando escribir un ensayo en español pero hoy me bloqueo y no me sale ninguna idea».', situationHy: '«Շաբաթներ է՝ փորձում եմ իսպաներեն շարադրություն գրել, բայց այսօր միտքս փակվել է»։', requiredGrammar: 'En vez de + infinitivo / Cuando + subjuntivo', exampleStarter: 'En vez de forzarte ahora, sal a darte una vuelta y cuando…', sampleResponseEs: 'Ani, en vez de quedarte mirando la hoja en blanco, date una vuelta sin móvil; cuando vuelvas descansada, te saldrá mucho mejor.', keywords: ['en vez de', 'cuando', 'vuelta', 'no pasa nada'] },
  { id: 'ps4', patientName: 'Carlos (emprendedor)', situationEs: '«Trabajo doce horas al día y reviso el teléfono a medianoche; siento que estoy perdiendo el equilibrio con mi familia».', situationHy: '«Օրը տասներկու ժամ աշխատում եմ և կեսգիշերին հեռախոս եմ ստուգում․ կորցնում եմ հավասարակշռությունը»։', requiredGrammar: 'Si te pasas con… / Aunque + subjuntivo', exampleStarter: 'Carlos, si te pasas con el trabajo…, intenta desconectar aunque…', sampleResponseEs: 'Carlos, si te pasas con el trabajo y no llegas a tu familia, la balanza se rompe. Deja el móvil fuera del dormitorio, aunque al principio te cueste.', keywords: ['pasas', 'aunque', 'móvil', 'equilibrio', 'desconectar'] },
  { id: 'ps5', patientName: 'Sofía (diseñadora)', situationEs: '«Llevo cinco años en un puesto cómodo pero ya no me ilusiona; tengo miedo de dejar el equipo por si se enfadan conmigo».', situationHy: '«Հինգ տարի նույն տեղում եմ, այլևս չի ոգևորում, բայց վախենում եմ, որ թիմը կնեղանա»։', requiredGrammar: 'Cuando llevas… / Ser sincero contigo mismo', exampleStarter: 'Cuando llevas tanto tiempo…, lo más sano es ser sincero…', sampleResponseEs: 'Sofía, cuando llevas un montón de tiempo en algo que ya no te hace ilusión, toca ser sincera contigo misma y hablar con transparencia con tus compañeros.', keywords: ['llevas', 'sincer', 'ilusión', 'tiempo'] },
  { id: 'ps6', patientName: 'David (cantautor)', situationEs: '«Quiero usar una frase en otro idioma en mi nueva canción, pero no estoy seguro de su traducción exacta».', situationHy: '«Ուզում եմ նոր երգումս օտար լեզվով արտահայտություն օգտագործել, բայց վստահ չեմ թարգմանության վրա»։', requiredGrammar: 'No vaya a ser que + subjuntivo / Pedir que + subjuntivo', exampleStarter: 'Te recomiendo que pidas a un nativo que…, no vaya a ser que…', sampleResponseEs: 'David, te aconsejo que pidas a un hablante nativo que te revise la letra antes de grabar, no vaya a ser que diga algo raro o fuera de contexto.', keywords: ['no vaya a ser que', 'pidas', 'traduz', 'raro'] },
];

// Juego 18: Duelo de gramática (Profesor vs Estudiante)
export interface DuelQuestion {
  id: string;
  topic: 'Subjuntivo' | 'Expresiones' | 'Tiempos verbales' | 'Preposiciones y pronombres';
  level: 'B1' | 'B2' | 'C1';
  promptEs: string;
  promptHy: string;
  options: string[];
  correctIdx: number;
  explanationEs: string;
}

export const DUEL_QUESTIONS: DuelQuestion[] = [
  { id: 'dq01', topic: 'Subjuntivo', level: 'B1', promptEs: 'Ya veremos cuándo ___ el momento.', promptHy: 'Կտեսնենք, երբ պահը գա։', options: ['llegue', 'llegará', 'llega', 'llegó'], correctIdx: 0, explanationEs: '«Cuando» con futuro rige presente de subjuntivo.' },
  { id: 'dq02', topic: 'Subjuntivo', level: 'B1', promptEs: 'Cuando su hija ___ cinco años, hablará varios idiomas.', promptHy: 'Երբ դուստրը հինգ տարեկան դառնա…', options: ['tenga', 'tendrá', 'tiene', 'tenía'], correctIdx: 0, explanationEs: 'Futuro temporal tras «cuando» → «tenga».' },
  { id: 'dq03', topic: 'Subjuntivo', level: 'B2', promptEs: 'Quiero crear algo que se ___ arte.', promptHy: 'Ուզում եմ ստեղծել մի բան, որը համարվի արվեստ։', options: ['considere', 'considera', 'consideró', 'considerará'], correctIdx: 0, explanationEs: 'Antecedente indefinido «algo» → subjuntivo.' },
  { id: 'dq04', topic: 'Subjuntivo', level: 'B2', promptEs: 'Antes de que ___ el disco, pulieron cada tema.', promptHy: 'Մինչ ալբոմի դուրս գալը…', options: ['saliese', 'salió', 'salía', 'saldrá'], correctIdx: 0, explanationEs: '«Antes de que» en pasado → imperfecto de subjuntivo.' },
  { id: 'dq05', topic: 'Subjuntivo', level: 'B2', promptEs: 'Sonaba como si ___ afro house.', promptHy: 'Հնչում էր՝ կարծես afro house լիներ։', options: ['fuera', 'es', 'sea', 'será'], correctIdx: 0, explanationEs: '«Como si» exige imperfecto de subjuntivo.' },
  { id: 'dq06', topic: 'Subjuntivo', level: 'C1', promptEs: 'Lo tradujo bien, no vaya a ser que ___ algo raro.', promptHy: 'Թարգմանեց, որ հանկարծ տարօրինակ բան չասեն։', options: ['digan', 'dicen', 'dirán', 'decían'], correctIdx: 0, explanationEs: '«No vaya a ser que» rige subjuntivo.' },
  { id: 'dq07', topic: 'Subjuntivo', level: 'B2', promptEs: 'Normal que ___ que es tu disco más personal.', promptHy: 'Բնական է, որ զգում ես…', options: ['sientas', 'sientes', 'sentirás', 'sentiste'], correctIdx: 0, explanationEs: 'Valoración + subjuntivo.' },
  { id: 'dq08', topic: 'Subjuntivo', level: 'C1', promptEs: 'Era cuestión de tiempo que ___ algo así.', promptHy: 'Ժամանակի հարց էր, որ նման բան պատահեր։', options: ['pasase', 'pasó', 'pasa', 'pasará'], correctIdx: 0, explanationEs: 'Valoración en pasado → imperfecto de subjuntivo.' },
  { id: 'dq09', topic: 'Subjuntivo', level: 'B2', promptEs: 'Da igual con quién ___ componiendo.', promptHy: 'Կապ չունի՝ ում հետ եմ ստեղծագործում։', options: ['esté', 'estoy', 'estaré', 'estaba'], correctIdx: 0, explanationEs: '«Da igual + interrogativo» abierto → subjuntivo.' },
  { id: 'dq10', topic: 'Subjuntivo', level: 'B2', promptEs: 'Quería que los chicos ___ en mis conciertos.', promptHy: 'Ուզում էի, որ երիտասարդները երգեին իմ համերգներին։', options: ['cantasen', 'cantan', 'cantaron', 'cantarán'], correctIdx: 0, explanationEs: 'Deseo en pasado + distinto sujeto → imperfecto de subjuntivo.' },
  { id: 'dq11', topic: 'Subjuntivo', level: 'B2', promptEs: 'Intenta desconectar, aunque igual no ___ del todo.', promptHy: 'Փորձիր անջատվել, թեև գուցե լիովին չկարողանաս։', options: ['puedas', 'puedes', 'podrás', 'podías'], correctIdx: 0, explanationEs: 'Concesión hipotética → subjuntivo.' },
  { id: 'dq12', topic: 'Subjuntivo', level: 'C1', promptEs: '¿Estarías aquí si no ___ pasado por La Voz?', promptHy: 'Այստեղ կլինեի՞ր, եթե «La Voz»-ով անցած չլինեիր։', options: ['hubieras', 'habrías', 'has', 'habías'], correctIdx: 0, explanationEs: 'Condicional mixto: «si + pluscuamperfecto de subjuntivo».' },

  { id: 'dq13', topic: 'Expresiones', level: 'B1', promptEs: '¿Qué significa «estar destrozado»?', promptHy: 'Ի՞նչ է նշանակում «estar destrozado»։', options: ['Estar agotadísimo', 'Estar ilusionado', 'Estar enfadado', 'Estar seguro'], correctIdx: 0, explanationEs: 'Cansancio extremo físico o mental.' },
  { id: 'dq14', topic: 'Expresiones', level: 'B1', promptEs: '«Buen rollo» se refiere a…', promptHy: '«Buen rollo»-ն վերաբերում է…', options: ['Ambiente cálido y positivo', 'Mucho dinero', 'Una canción lenta', 'Un viaje largo'], correctIdx: 0, explanationEs: 'Expresión coloquial para buen ambiente.' },
  { id: 'dq15', topic: 'Expresiones', level: 'B2', promptEs: '«Las mujeres nos dan quinientas vueltas» significa que…', promptHy: 'Ի՞նչ է նշանակում «nos dan quinientas vueltas»։', options: ['Nos superan con enorme ventaja', 'Nos hacen dar paseos', 'Nos confunden siempre', 'Nos piden consejos'], correctIdx: 0, explanationEs: 'Hipérbole de admiración y superioridad.' },
  { id: 'dq16', topic: 'Expresiones', level: 'B2', promptEs: '«Me lo tomé muy a pecho» significa…', promptHy: 'Ի՞նչ է նշանակում «me lo tomé muy a pecho»։', options: ['Me afectó demasiado emocionalmente', 'Me reí muchísimo', 'Lo olvidé enseguida', 'Lo celebré con amigos'], correctIdx: 0, explanationEs: 'Implicación emocional excesiva.' },
  { id: 'dq17', topic: 'Expresiones', level: 'C1', promptEs: '¿Cuál es el sentido de «currárselo todos los días»?', promptHy: 'Ի՞նչ է նշանակում «currárselo todos los días»։', options: ['Esforzarse al máximo cada día', 'Tener suerte sin trabajar', 'Cambiar de profesión', 'Salir de fiesta diario'], correctIdx: 0, explanationEs: '«Currar» = trabajar; «currárselo» = esforzarse mucho.' },
  { id: 'dq18', topic: 'Expresiones', level: 'B2', promptEs: '¿Qué significa «tener una canción en bucle»?', promptHy: 'Ի՞նչ է նշանակում «tener una canción en bucle»։', options: ['Escucharla repetidamente sin parar', 'Grabarla en vinilo', 'Cambiarle el título', 'Cantársela a alguien'], correctIdx: 0, explanationEs: 'Repetición continua.' },
  { id: 'dq19', topic: 'Expresiones', level: 'B2', promptEs: '«Empaparse de la música local» equivale a…', promptHy: '«Empaparse de la música local» նշանակում է…', options: ['Absorberla profundamente', 'Evitar escucharla', 'Criticarla en redes', 'Grabarla bajo la lluvia'], correctIdx: 0, explanationEs: 'Inmersión cultural intensa.' },
  { id: 'dq20', topic: 'Expresiones', level: 'B1', promptEs: '¿Qué significa «molar» en español de España?', promptHy: 'Ի՞նչ է նշանակում «molar»։', options: ['Gustar mucho / ser genial', 'Cansar', 'Molestar', 'Dudarlo'], correctIdx: 0, explanationEs: 'Verbo coloquial muy común equivalente a «gustar mucho».' },

  { id: 'dq21', topic: 'Tiempos verbales', level: 'B2', promptEs: 'Varios sencillos ya se ___ con anterioridad.', promptHy: 'Մի քանի սինգլ արդեն ավելի վաղ թողարկվել էին։', options: ['habían lanzado', 'han lanzado', 'lanzan', 'lanzarán'], correctIdx: 0, explanationEs: 'Anterioridad en el pasado → pluscuamperfecto.' },
  { id: 'dq22', topic: 'Tiempos verbales', level: 'C1', promptEs: 'Me hubiese gustado ___ nacido en el sur.', promptHy: 'Կցանկանայի ծնված լինել հարավում։', options: ['haber', 'he', 'había', 'haya'], correctIdx: 0, explanationEs: 'Infinitivo compuesto tras «me hubiese gustado».' },
  { id: 'dq23', topic: 'Tiempos verbales', level: 'B1', promptEs: 'No son los temas que la gente ___ conocer.', promptHy: 'Դրանք այն երգերը չեն, որ մարդիկ սովորաբար ճանաչում են։', options: ['suele', 'solió', 'solerá', 'ha solido'], correctIdx: 0, explanationEs: 'Hábito presente con «soler».' },
  { id: 'dq24', topic: 'Tiempos verbales', level: 'B1', promptEs: 'Mucha gente todavía me sigue ___ por La Voz.', promptHy: 'Շատերը դեռ շարունակում են ինձ ճանաչել…', options: ['reconociendo', 'reconocer', 'reconocido', 'reconoce'], correctIdx: 0, explanationEs: '«Seguir + gerundio» indica continuidad.' },
  { id: 'dq25', topic: 'Tiempos verbales', level: 'B1', promptEs: 'Cuando llevas un montón de tiempo ___ algo…', promptHy: 'Երբ շատ երկար ժամանակ մի բան ես անում…', options: ['haciendo', 'hacer', 'hecho', 'haces'], correctIdx: 0, explanationEs: '«Llevar + duración + gerundio».' },
  { id: 'dq26', topic: 'Tiempos verbales', level: 'B2', promptEs: 'A cada amigo le ___ súper bien ahora mismo.', promptHy: 'Ամեն ընկերոջ գործերը հիմա հիանալի են ընթանում։', options: ['está yendo', 'estaba ido', 'va a ido', 'fue yendo'], correctIdx: 0, explanationEs: 'Progresivo irregular de ir: «está yendo».' },
  { id: 'dq27', topic: 'Tiempos verbales', level: 'C1', promptEs: 'Si hubiesen sabido qué iba a pasar, ___ otra cosa.', promptHy: 'Եթե իմանային՝ ինչ էր պատահելու, այլ բան կասեին։', options: ['habrían dicho', 'dirán', 'dijeron', 'dicen'], correctIdx: 0, explanationEs: 'Condicional tipo 3: «habrían dicho» / «hubiesen dicho».' },
  { id: 'dq28', topic: 'Tiempos verbales', level: 'B2', promptEs: 'Cada vez que lo ___, está aquí conmigo.', promptHy: 'Ամեն անգամ, երբ լսում եմ այն, նա այստեղ է՝ ինձ հետ։', options: ['escucho', 'escuche', 'escucharé', 'escuchase'], correctIdx: 0, explanationEs: 'Experiencia real repetida en presente → indicativo.' },

  { id: 'dq29', topic: 'Preposiciones y pronombres', level: 'B1', promptEs: '___ da muy bien esa canción.', promptHy: 'Այդ երգը քեզ մոտ շատ լավ է ստացվում։', options: ['Se te', 'Te se', 'Lo te', 'Se lo'], correctIdx: 0, explanationEs: '«Se» precede siempre a «me/te/le/nos».' },
  { id: 'dq30', topic: 'Preposiciones y pronombres', level: 'B1', promptEs: 'Hay que ser sincero ___ mismo.', promptHy: 'Պետք է ինքդ քեզ հետ անկեղծ լինես։', options: ['contigo', 'con ti', 'con tú', 'te'], correctIdx: 0, explanationEs: '«Con + ti» → «contigo».' },
  { id: 'dq31', topic: 'Preposiciones y pronombres', level: 'B2', promptEs: 'Es clave no olvidarse ___ su mujer.', promptHy: 'Կարևոր է չմոռանալ իր կնոջ մասին։', options: ['de', 'a', 'en', 'por'], correctIdx: 0, explanationEs: '«Olvidarse» rige siempre «de».' },
  { id: 'dq32', topic: 'Preposiciones y pronombres', level: 'B1', promptEs: 'En vez ___ lanzar dardos, lanzas hachas.', promptHy: 'Տեգեր նետելու փոխարեն կացիններ ես նետում։', options: ['de', 'que', 'a', 'por'], correctIdx: 0, explanationEs: 'Locución fija: «en vez de + infinitivo».' },
  { id: 'dq33', topic: 'Preposiciones y pronombres', level: 'B2', promptEs: 'Si ___ con uno y no llegas al otro…', promptHy: 'Եթե մեկում չափն անցնես, իսկ մյուսին չհասցնես…', options: ['te pasas', 'pasas', 'te lo pasas', 'lo pasas'], correctIdx: 0, explanationEs: 'Excederse = «pasarse con».' },
  { id: 'dq34', topic: 'Preposiciones y pronombres', level: 'B1', promptEs: 'En el estudio siempre ___ paso muy bien.', promptHy: 'Ստուդիայում միշտ շատ լավ ժամանակ եմ անցկացնում։', options: ['me lo', 'me', 'lo me', 'se me'], correctIdx: 0, explanationEs: '«Pasárselo bien» lleva «lo» obligatorio.' },
  { id: 'dq35', topic: 'Preposiciones y pronombres', level: 'B2', promptEs: '___ ahí empiezas a valorar más cada hora.', promptHy: 'Դրանից հետո սկսում ես ավելի գնահատել ամեն ժամը։', options: ['A partir de', 'Desde de', 'En partir de', 'A partir a'], correctIdx: 0, explanationEs: 'Marcador temporal fijo: «a partir de ahí».' },
  { id: 'dq36', topic: 'Preposiciones y pronombres', level: 'C1', promptEs: 'Lo más duro es ___ sentirte culpable al viajar.', promptHy: 'Ամենադժվարը ճամփորդելիս մեղավոր զգալն է։', options: ['el', 'la', 'lo', 'un'], correctIdx: 0, explanationEs: 'Infinitivo sustantivado siempre con artículo «el».' },
];
