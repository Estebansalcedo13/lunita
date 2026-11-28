// Cuentos incluidos con la app (también se usan para generar supabase/seed.sql).
//
// Formato del contenido: un array de párrafos. Para poner un sonido escribe
// {clave} separado por espacios JUSTO DESPUÉS de la palabra que lo dispara.
// Claves disponibles: trueno, lluvia, viento, pajaros, aullido, rugido, toctoc,
// pasos, campana, magia, agua, burbujas, reloj, boing, fanfarria, aplausos.

export const LOCAL_STORIES = [
  {
    slug: 'caperucita-roja',
    title: 'Caperucita Roja',
    author: 'Tradicional (adaptación)',
    summary: 'Una niña, una cesta para la abuelita y un lobo con muy malas ideas.',
    category: 'Clásicos',
    age_min: 3, age_max: 7, minutes: 5,
    emoji: '🧺', color: '#ef6f6c', sort_order: 10,
    content: [
      'Había una vez una niña a la que todos llamaban Caperucita Roja, porque siempre llevaba una capa roja con capucha que le había tejido su abuelita.',
      'Una mañana soleada, su mamá le dijo: —Caperucita, lleva esta cesta con pan, miel y pastel a la abuelita, que está un poco enferma. Y recuerda: no te salgas del camino.',
      'Caperucita tomó la cesta y se fue saltando por el bosque. Los pájaros cantaban {pajaros} entre los árboles y las mariposas bailaban a su alrededor.',
      'De pronto, detrás de un tronco, apareció un lobo de ojos amarillos. —¿Adónde vas tan sola, niña? —preguntó con voz dulce. —A casa de mi abuelita, al otro lado del bosque —respondió Caperucita.',
      'El lobo sonrió con picardía y le dijo que por el sendero de las flores llegaría antes. Pero era mentira. Mientras Caperucita recogía flores, el lobo corrió y corrió {pasos} hasta la casa de la abuelita.',
      'Llamó a la puerta {toctoc} y, fingiendo ser Caperucita, entró. La abuelita, que era muy lista, se escondió en el armario. Entonces el lobo se puso su gorro y se metió en la cama.',
      'Cuando Caperucita llegó, la casa estaba en silencio. —Abuelita, ¡qué ojos tan grandes tienes! —Son para verte mejor. —Abuelita, ¡qué dientes tan grandes tienes! —¡Son para comerte mejor! —rugió {rugido} el lobo saltando de la cama.',
      'Caperucita gritó tan fuerte que un leñador que pasaba por allí entró corriendo. El lobo, asustado, salió por la ventana y aulló {aullido} mientras huía al fondo del bosque, para no volver jamás.',
      'La abuelita salió del armario, abrazó a Caperucita y los tres merendaron pan con miel. Desde aquel día, Caperucita siempre recordó el consejo de su mamá: no hablar con desconocidos y no salirse del camino. Y colorín colorado, este cuento se ha acabado. {aplausos}'
    ]
  },
  {
    slug: 'los-tres-cerditos',
    title: 'Los tres cerditos',
    author: 'Tradicional (adaptación)',
    summary: 'Paja, madera o ladrillo: ¿qué casa resistirá los soplidos del lobo?',
    category: 'Clásicos',
    age_min: 3, age_max: 7, minutes: 5,
    emoji: '🐷', color: '#f48fb1', sort_order: 20,
    content: [
      'En lo alto de una colina vivían tres cerditos hermanos. Un día decidieron que ya eran mayores y que cada uno construiría su propia casa.',
      'El cerdito más pequeño, que tenía mucha prisa por ir a jugar, hizo su casa de paja en un momento. El mediano la hizo de madera, clavando tablas con su martillo. El mayor, que era muy paciente, construyó su casa con ladrillos, uno sobre otro.',
      'Una tarde llegó el lobo feroz y llamó a la casa de paja {toctoc}. —¡Cerdito, cerdito, déjame entrar! —¡Ni hablar! —contestó el pequeño.',
      '—Entonces soplaré y soplaré, y tu casa derribaré. Y el lobo sopló tan fuerte {viento} que la casa de paja salió volando. El cerdito corrió a refugiarse en la casa de madera de su hermano.',
      'Pero el lobo los siguió {pasos} y volvió a soplar con todas sus fuerzas {viento}. Las tablas crujieron, la casa de madera se vino abajo, y los dos cerditos corrieron hasta la casa de ladrillos.',
      'El lobo sopló, y sopló, y volvió a soplar {viento}... pero la casa de ladrillos no se movió ni un poquito. Furioso, el lobo trepó al tejado para colarse por la chimenea.',
      'Los cerditos, que lo oyeron, pusieron una gran olla de agua sobre el fuego. Cuando el lobo bajó por la chimenea cayó dentro de la olla con un enorme chapuzón {agua}, salió dando un brinco {boing} y escapó aullando {aullido} por el bosque.',
      'Desde entonces, los tres cerditos vivieron juntos y felices en la casa de ladrillos, y los dos pequeños aprendieron que las cosas bien hechas, aunque cuesten más, valen la pena. {aplausos}'
    ]
  },
  {
    slug: 'la-liebre-y-la-tortuga',
    title: 'La liebre y la tortuga',
    author: 'Esopo (adaptación)',
    summary: 'Una carrera muy especial donde ir despacio no significa perder.',
    category: 'Animales',
    age_min: 3, age_max: 8, minutes: 4,
    emoji: '🐢', color: '#7cc26b', sort_order: 30,
    content: [
      'En un prado lleno de flores vivía una liebre muy veloz que siempre presumía: —¡Nadie corre más rápido que yo! Y se reía de los demás animales, sobre todo de la tortuga, que caminaba despacito.',
      'Un día la tortuga, cansada de las burlas, le dijo tranquilamente: —Te reto a una carrera. La liebre se rió tanto que se cayó de espaldas. —¿Tú? ¿Contra mí? ¡Acepto!',
      'Todos los animales del bosque se reunieron para verla. La lechuza dio la salida tocando una campana {campana}. ¡Y empezó la carrera!',
      'La liebre salió disparada {pasos} y en un momento dejó a la tortuga muy atrás. Como iba tan adelantada, pensó: «Me echaré una siestecita bajo este árbol. Total, esa tortuga tardará horas en llegar».',
      'Mientras la liebre dormía, los pájaros cantaban {pajaros} y el tiempo pasaba {reloj} sin que se diera cuenta. La tortuga, paso a paso, sin parar ni un momento, siguió avanzando por el camino.',
      'Cuando la liebre despertó, el sol ya se estaba escondiendo. Corrió con todas sus fuerzas, pero al llegar vio que la tortuga estaba a punto de cruzar la meta. ¡La tortuga ganó la carrera! {fanfarria}',
      'Todos los animales aplaudieron {aplausos} a la tortuga. Y la liebre, avergonzada, aprendió que la constancia vale más que la rapidez, y que nunca hay que burlarse de nadie.'
    ]
  },
  {
    slug: 'el-dragon-con-hipo',
    title: 'El dragón que tenía hipo',
    author: 'Lunita',
    summary: 'Fosforito no para de tener hipo… ¡y cada hipo es una chispa de fuego!',
    category: 'Fantasía',
    age_min: 3, age_max: 8, minutes: 5,
    emoji: '🐉', color: '#4fb98a', sort_order: 40,
    content: [
      'En lo alto de una montaña morada vivía Fosforito, un dragón pequeño y verde que tenía un problema muy grande: ¡no podía parar de tener hipo! Hip {boing}. Hip {boing}.',
      'Cada vez que le daba el hipo, de su nariz salía una chispa de fuego, y ya había chamuscado la cola de una ardilla, el sombrero de un granjero y la mitad de un pastel de cumpleaños.',
      '—¡Tengo que curarme este hipo! —dijo Fosforito muy decidido. Y se fue volando a visitar a sus amigos del valle.',
      'El oso le dijo: —Bebe agua del río sin respirar. Fosforito bebió y bebió {agua}... pero entonces: hip {boing}. ¡Y salió una nube de vapor!',
      'La rana le dijo: —Ponte cabeza abajo y cuenta hasta diez. Fosforito se puso cabeza abajo, contó hasta diez y... hip {boing}. ¡Se cayó rodando por la hierba!',
      'Al final llegó a la cueva de la vieja maga Remedios, que removía un caldero lleno de burbujas {burbujas}. —Para el hipo de dragón —dijo la maga— no hay nada mejor que un buen susto.',
      'Y sin avisar, la maga soltó un grito tan grande {rugido} que hasta las piedras temblaron. Fosforito dio un salto hasta el techo de la cueva... y luego esperó. Y esperó. ¡El hipo había desaparecido! {magia}',
      'Fosforito volvió a casa tan contento que repicaron las campanas del pueblo {campana}. Esa noche, en la fiesta de la montaña, encendió todas las velas del pastel con una sola chispa, y todos lo aplaudieron {aplausos}. Y colorín colorado, este cuento se ha acabado.'
    ]
  },
  {
    slug: 'la-nube-lulu',
    title: 'La nube Lulú',
    author: 'Lunita',
    summary: 'Lulú no quiere llover nunca, pero el pueblo la necesita.',
    category: 'Naturaleza',
    age_min: 3, age_max: 7, minutes: 4,
    emoji: '☁️', color: '#6cb8ea', sort_order: 50,
    content: [
      'Lulú era una nube blanca y esponjosa que vivía en el cielo de un pueblo pequeño. Le encantaba flotar despacito, mirar a los niños jugar y cambiar de forma: a veces era un conejo, a veces un barco y a veces un helado gigante.',
      'Pero Lulú tenía un secreto: no quería llover nunca. —Si lluevo —pensaba—, me haré pequeñita y desapareceré.',
      'Pasaron los días y los meses. El río se quedó casi sin agua, las flores agacharon la cabeza y los pájaros ya no cantaban como antes. Hasta el viento {viento} soplaba triste entre los campos secos.',
      'Una mañana, una niña llamada Sara miró al cielo y dijo en voz bajita: —Nube bonita, ¿podrías regalarnos un poquito de lluvia? Mi huerto tiene mucha sed.',
      'Lulú se quedó pensando. Tenía miedo, pero también quería ayudar. Respiró hondo, se puso gris y grandota y, con un pequeño trueno {trueno}, empezó a llover {lluvia}.',
      'Las gotas cayeron sobre los tejados, el río volvió a cantar, las flores levantaron la cabeza y los pájaros salieron a celebrar {pajaros}.',
      'Y entonces Lulú descubrió algo maravilloso: no había desaparecido. El sol calentó el agua de los charcos, el agua subió otra vez al cielo, y Lulú volvió a ser una nube blanca y esponjosa. {magia}',
      'Desde aquel día, Lulú llueve cuando el pueblo la necesita, porque aprendió que compartir lo que uno tiene no nos hace más pequeños, sino más grandes. Y cada atardecer, antes de dormir, toma forma de corazón.'
    ]
  },
  {
    slug: 'coralina-y-la-luna',
    title: 'Coralina y la luna',
    author: 'Lunita',
    summary: 'Una pequeña estrella de mar sueña con tocar la luna. Ideal para dormir.',
    category: 'Para dormir',
    age_min: 2, age_max: 6, minutes: 4,
    emoji: '⭐', color: '#7b84e3', sort_order: 60,
    content: [
      'En el fondo del mar, entre corales de colores, vivía Coralina, una pequeña estrella de mar que tenía un sueño: tocar la luna que cada noche brillaba sobre las olas.',
      'Una noche tranquila, Coralina decidió subir. Se despidió de su amigo el pulpo y empezó a nadar hacia arriba, entre burbujas {burbujas} que subían como perlas.',
      'Por el camino encontró a una tortuga muy viejita. —¿Adónde vas tan tarde, pequeña? —A tocar la luna —respondió Coralina. La tortuga sonrió y la llevó un rato sobre su caparazón.',
      'Cuando por fin llegaron a la superficie, Coralina asomó la cabeza {agua}. Allí estaba la luna, enorme y plateada... ¡pero estaba muy, muy lejos en el cielo!',
      'Coralina se puso un poco triste. Entonces miró hacia abajo y vio algo increíble: la luna también estaba en el agua, reflejada en el mar, temblando suavecita con cada ola.',
      'Coralina estiró uno de sus bracitos y tocó el reflejo. Miles de lucecitas brillaron a su alrededor {magia}, y a lo lejos sonó la campana de un barco {campana}, como si la luna le diera las buenas noches.',
      'Feliz, Coralina volvió a su casa entre los corales, se acurrucó en la arena y cerró los ojos. Y mientras las olas la mecían despacito, soñó que bailaba con la luna. Buenas noches, pequeña estrella. Buenas noches a ti también.'
    ]
  }
];
