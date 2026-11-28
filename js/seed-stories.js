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
  },
  {
    slug: 'el-leon-y-el-raton',
    title: 'El león y el ratón',
    author: 'Esopo (adaptación)',
    summary: 'Hasta el más pequeño puede ayudar al más grande.',
    category: 'Animales',
    age_min: 3, age_max: 8, minutes: 4,
    emoji: '🦁', color: '#e9a23b', sort_order: 70,
    content: [
      'En la sabana, bajo un árbol enorme, dormía la siesta un león grande y dorado. Un ratoncito que buscaba semillas pasó corriendo y, sin darse cuenta, ¡trepó por la nariz del león!',
      'El león despertó de un salto y soltó un rugido {rugido} tan fuerte que todas las hojas del árbol temblaron. Con su pata atrapó al ratoncito por la cola.',
      '—Por favor, señor león, no me haga daño —dijo el ratoncito temblando—. Si me deja ir, algún día le ayudaré. El león se rió muchísimo: —¿Tú, tan chiquito, ayudarme a mí? Pero como era un león bueno, lo dejó marchar.',
      'Pocos días después, unos cazadores tendieron una red entre los árboles. El león cayó en la trampa y, por más que tiraba y rugía {rugido}, no podía escapar.',
      'El ratoncito escuchó los rugidos desde muy lejos y corrió {pasos} tan rápido como pudo. Cuando llegó, vio al león atrapado y le dijo: —No se preocupe, amigo. Yo lo voy a sacar de aquí.',
      'Con sus dientecitos afilados empezó a morder la cuerda, nudo por nudo, sin descansar. Y poco a poco, la red se fue abriendo, hasta que el león quedó libre. {magia}',
      'Desde ese día, el león y el ratoncito fueron los mejores amigos de toda la sabana. Y el león nunca olvidó que no importa lo pequeño que seas: siempre puedes hacer algo grande por los demás. {aplausos}'
    ]
  },
  {
    slug: 'el-patito-feo',
    title: 'El patito feo',
    author: 'H. C. Andersen (adaptación)',
    summary: 'Un patito distinto descubre quién es en realidad.',
    category: 'Clásicos',
    age_min: 3, age_max: 8, minutes: 5,
    emoji: '🦢', color: '#82bfe3', sort_order: 80,
    content: [
      'Una mañana de verano, junto al estanque, mamá pata miraba sus huevos. Uno a uno se fueron rompiendo, y salieron cinco patitos amarillos y suaves. Pero el último huevo, el más grande, tardaba en abrirse.',
      'Cuando por fin se abrió, salió un patito gris, grandote y torpe, muy diferente a sus hermanos. —¡Qué patito tan feo! —dijeron los animales de la granja, y se reían de él.',
      'El patito se sentía tan triste que una noche decidió irse lejos. Caminó por el campo mientras soplaba un viento frío {viento}, y buscó un lugar donde nadie se burlara de él.',
      'Pasó el otoño solito entre los juncos. Luego llegó el invierno, con su nieve blanca, y el patito tuvo que esconderse para no tener frío. Pero nunca dejó de nadar ni de soñar.',
      'Cuando volvió la primavera, los pájaros cantaron {pajaros} y el sol calentó el agua del lago. El patito vio a lo lejos unas aves blancas y hermosas que nadaban con elegancia. Eran cisnes.',
      'Tímido, se acercó nadando despacito {agua} y bajó la cabeza, pensando que también se reirían de él. Pero entonces vio su reflejo en el agua… ¡y no era un patito gris! Era un cisne blanco y precioso. {magia}',
      'Los cisnes lo recibieron con alegría, y él, por primera vez, se sintió en casa. Había aprendido que cada uno crece a su manera, y que ser diferente es algo maravilloso.'
    ]
  },
  {
    slug: 'la-cigarra-y-la-hormiga',
    title: 'La cigarra y la hormiga',
    author: 'Esopo (adaptación)',
    summary: 'Una cantaba todo el verano, la otra trabajaba… y al final, compartieron.',
    category: 'Animales',
    age_min: 3, age_max: 8, minutes: 4,
    emoji: '🐜', color: '#d98b4f', sort_order: 90,
    content: [
      'Era un verano caluroso y alegre. Mientras los pájaros cantaban {pajaros} en los árboles, una cigarra se pasaba el día entero tocando su violín y cantando bajo el sol.',
      'Cerca de allí, una hormiguita iba y venía {pasos} cargando granos de trigo hacia su casita bajo la tierra. —Cigarra, ¿por qué no guardas comida para el invierno? —le preguntó. —¡Bah! Todavía falta mucho —respondió la cigarra, y siguió cantando.',
      'Pero el verano se terminó. Llegó el otoño con su viento frío {viento}, las hojas cayeron de los árboles y después empezó a llover {lluvia} sin parar.',
      'La cigarra, con frío y con mucha hambre, ya no tenía ganas de cantar. Caminó hasta la casita de la hormiga y tocó la puerta {toctoc}. —Hormiguita, ¿podrías darme un poquito de comida?',
      'La hormiga la miró, y aunque recordó todo lo que le había dicho, abrió la puerta de par en par. —Pasa, que afuera hace frío. Aquí hay comida para las dos.',
      'Esa noche, junto al fuego, la cigarra tocó su violín más bonito para agradecerle. Y desde entonces, cada verano, la cigarra cantaba… pero también ayudaba a guardar comida. {aplausos}',
      'Porque las dos aprendieron algo: es bueno trabajar y prepararse, y es todavía mejor compartir con quien lo necesita.'
    ]
  },
  {
    slug: 'ricitos-de-oro',
    title: 'Ricitos de Oro y los tres osos',
    author: 'Tradicional (adaptación)',
    summary: 'Una niña curiosa entra en la casa de tres osos… ¡y se queda dormida!',
    category: 'Clásicos',
    age_min: 3, age_max: 7, minutes: 5,
    emoji: '🐻', color: '#c58d5c', sort_order: 100,
    content: [
      'En una casita del bosque vivían tres osos: papá oso, que era muy grande; mamá osa, que era mediana; y el osito, que era pequeñito. Una mañana prepararon avena para el desayuno, pero estaba tan caliente que salieron a pasear mientras se enfriaba.',
      'Por el bosque caminaba una niña de cabello dorado y rizado a la que todos llamaban Ricitos de Oro. Al ver la casita, tocó la puerta {toctoc}. Nadie respondió, y como era muy curiosa, entró.',
      'En la mesa había tres platos. La avena del plato grande estaba muy caliente; la del mediano, muy fría; y la del pequeño estaba perfecta. ¡Y se la comió toda!',
      'Luego vio tres sillas. La grande era muy dura, la mediana muy blanda y la pequeña era perfecta… pero al sentarse, ¡crac!, la sillita se rompió {boing}.',
      'Con sueño, subió a la habitación. La cama grande era muy alta, la mediana muy hundida y la pequeña era tan cómoda que Ricitos de Oro se quedó profundamente dormida.',
      'Entonces volvieron los tres osos {pasos}. —¡Alguien probó mi avena! —dijo papá oso con voz grave {rugido}. —¡Alguien se comió la mía y rompió mi silla! —lloró el osito. Subieron despacito las escaleras y… —¡Hay una niña en mi cama!',
      'Ricitos de Oro despertó, vio a los tres osos y se llevó un susto enorme. —¡Perdón, perdón! —dijo, y salió corriendo hasta su casa. Desde aquel día aprendió a no entrar en casas ajenas sin permiso. Y colorín colorado, este cuento se ha acabado.'
    ]
  },
  {
    slug: 'bruno-no-quiere-dormir',
    title: 'Bruno no quiere dormir',
    author: 'Lunita',
    summary: 'Un osito que no tiene sueño descubre cómo se duerme el bosque.',
    category: 'Para dormir',
    age_min: 2, age_max: 6, minutes: 4,
    emoji: '🧸', color: '#a394e0', sort_order: 110,
    content: [
      'Ya era de noche en el bosque, y el reloj de la cueva hacía tic, tac {reloj}. Mamá osa arropó a Bruno con su manta de hojas, pero Bruno abrió los ojos muy grandes y dijo: —Mamá, no tengo nada de sueño.',
      '—Está bien —sonrió mamá osa—. Vamos a ver cómo se va a dormir el bosque. Y salieron despacito, de la mano, bajo un cielo lleno de estrellas.',
      'Primero vieron a los pajaritos, que se acomodaban en su nido y piaban bajito {pajaros} para darse las buenas noches. Bruno bostezó un poquito, pero dijo: —Yo todavía no tengo sueño.',
      'Después vieron a los conejitos, acurrucados unos con otros dentro de su madriguera, y al río, que corría despacito, como si cantara una canción de cuna {agua}.',
      'Más allá, el viento movía suavecito las hojas {viento}, y la luna iluminaba el camino con su luz plateada. Bruno bostezó otra vez, más largo. Uaaaa.',
      'A lo lejos sonó la campana de la granja {campana}, como cada noche. —Es hora de que todos descansen —susurró mamá osa. Y Bruno, con los ojitos medio cerrados, dijo: —Mamá… creo que ahora sí tengo un poquito de sueño.',
      'Mamá osa lo cargó en brazos, volvió a la cueva y lo acostó en su camita. Las estrellas brillaron un poquito más fuerte {magia}, y Bruno se quedó dormido, tranquilo y feliz. Buenas noches, Bruno. Buenas noches, bosque. Buenas noches a ti.'
    ]
  },
  {
    slug: 'lucia-la-luciernaga',
    title: 'Lucía, la luciérnaga',
    author: 'Lunita',
    summary: 'Una luciérnaga pierde su luz en una noche de tormenta.',
    category: 'Para dormir',
    age_min: 2, age_max: 7, minutes: 4,
    emoji: '💡', color: '#4a55a2', sort_order: 120,
    content: [
      'En un jardín lleno de flores vivía Lucía, una luciérnaga pequeñita con una lucecita amarilla en la colita. Cada noche, Lucía volaba entre las flores para iluminar el camino de sus amigos.',
      'Una noche llegó una tormenta. El viento sopló fuerte {viento}, sonó un trueno {trueno} y empezó a llover {lluvia}. Lucía se escondió debajo de una hoja grande, y cuando la lluvia paró, se dio cuenta de algo muy triste: su luz se había apagado.',
      '—¿Dónde está mi luz? —lloró Lucía—. Ahora no podré ayudar a nadie. Y se quedó sentadita en la hoja, con la cabeza baja.',
      'Al rato se acercó el caracol, muy despacito. —Lucía, tu luz no se fue —le dijo—. Solo está cansada. La luz de las luciérnagas vuelve cuando el corazón está contento.',
      'Entonces llegaron sus amigos: la mariquita, la abejita y el grillo, que empezó a cantar una canción muy suave. Se sentaron alrededor de Lucía y le contaron chistes hasta que ella se rió.',
      'Y mientras Lucía se reía, sintió un cosquilleo en la colita. Primero fue una chispita, luego un brillo pequeñito, y al final su luz volvió a encenderse, más bonita que nunca {magia}.',
      'Esa noche, Lucía iluminó el jardín para todos sus amigos, que se fueron a dormir felices. Porque a veces, cuando nuestra luz se apaga, los amigos nos ayudan a encenderla otra vez. Buenas noches, Lucía.'
    ]
  },
  {
    slug: 'el-pirata-que-temia-al-agua',
    title: 'El pirata que le temía al agua',
    author: 'Lunita',
    summary: 'El capitán Barbas tiene un barco, un loro… y miedo al mar.',
    category: 'Aventuras',
    age_min: 4, age_max: 9, minutes: 5,
    emoji: '⛵', color: '#3a9cc6', sort_order: 130,
    content: [
      'El capitán Barbas era el pirata más famoso de los siete mares. Tenía un barco enorme, una pata de palo y un loro llamado Pimienta. Pero tenía un secreto que nadie conocía: ¡le daba muchísimo miedo el agua!',
      'Cada mañana, cuando la campana del barco sonaba {campana}, el capitán Barbas se quedaba en su camarote, bien lejos de las olas. —Pimienta, ¿tú crees que alguien sospecha? —preguntaba. —¡Sospecha, sospecha! —repetía el loro.',
      'Un día, el barco navegaba en busca de un tesoro, cuando el cielo se puso negro. Sonó un trueno {trueno}, sopló un viento furioso {viento} y una ola gigante sacudió el barco de lado a lado.',
      '—¡Grumete al agua! —gritó un marinero. El más pequeño de la tripulación se había caído al mar {agua}. Todos miraron al capitán, y el capitán Barbas sintió que le temblaban las piernas.',
      'Pero entonces pensó en el pequeño grumete, respiró hondo y… ¡saltó! Nadó con todas sus fuerzas, agarró al grumete y, juntos, se sujetaron de una cuerda hasta que los subieron al barco.',
      'La tormenta pasó, salió el sol y toda la tripulación gritó: —¡Viva el capitán Barbas! {fanfarria} Y el capitán, todavía mojado, confesó su secreto: —Tenía mucho miedo… pero mi amigo me necesitaba.',
      'Desde entonces, el capitán Barbas aprendió a nadar, y cada tarde se da un chapuzón con el grumete. Porque ser valiente no es no tener miedo, sino hacer lo correcto aunque lo tengas. {aplausos}'
    ]
  },
  {
    slug: 'el-robot-que-aprendio-a-abrazar',
    title: 'El robot que aprendió a abrazar',
    author: 'Lunita',
    summary: 'Tornillo sabe hacer de todo… menos dar abrazos.',
    category: 'Fantasía',
    age_min: 3, age_max: 8, minutes: 4,
    emoji: '🤖', color: '#8fa0bd', sort_order: 140,
    content: [
      'En un taller lleno de engranajes vivía Tornillo, un robot plateado con ojos de luz azul. Su reloj interno hacía tic, tac {reloj} todo el día, y sabía hacer de todo: barrer, cocinar, ordenar juguetes y hasta resolver sumas difíciles.',
      'Pero había algo que Tornillo no sabía hacer. Cada vez que la pequeña Ema llegaba del colegio, corría a abrazar a su abuelo, y Tornillo se quedaba mirando. —¿Qué es eso? —preguntó un día. —Es un abrazo —respondió Ema—. Sirve para decir te quiero.',
      'Tornillo buscó en todos sus manuales, pero no encontró las instrucciones. Intentó abrazar la escoba, y la escoba se cayó. Intentó abrazar la lámpara, ¡y la lámpara hizo boing {boing}! Intentó abrazar al gato, y el gato salió corriendo.',
      'Esa noche, Tornillo se sentó en un rincón con sus luces apagadas. —Nunca aprenderé —dijo con su voz metálica—. Ema lo encontró allí y se sentó a su lado.',
      '—Tornillo, un abrazo no se aprende en un manual —le explicó—. Solo tienes que abrir los brazos, apretar suavecito y pensar en alguien que quieres. Tornillo abrió sus brazos de metal, muy despacito, y abrazó a Ema con mucho cuidado.',
      'En ese momento, sus ojos se encendieron de un color que nunca habían tenido: un rosado tibio y brillante {magia}. —Ema —dijo Tornillo—, creo que acabo de decir te quiero.',
      'Desde ese día, Tornillo sigue barriendo, cocinando y ordenando… pero lo que más le gusta es dar abrazos a toda la familia. Y dicen que son los abrazos más calentitos del mundo. {aplausos}'
    ]
  },
  {
    slug: 'la-gallinita-roja',
    title: 'La gallinita roja',
    author: 'Tradicional (adaptación)',
    summary: '¿Quién me ayuda a sembrar el trigo? ¡Yo no!',
    category: 'Animales',
    age_min: 2, age_max: 6, minutes: 4,
    emoji: '🐔', color: '#e2604f', sort_order: 150,
    content: [
      'En una granja vivía una gallinita roja junto con un perro, un gato y un pato. Una mañana, mientras escarbaba en la tierra, la gallinita encontró unos granos de trigo.',
      '—¿Quién me ayuda a sembrar este trigo? —preguntó. —Yo no —dijo el perro. —Yo no —dijo el gato. —Yo no —dijo el pato. —Entonces lo sembraré yo sola —dijo la gallinita. Y así lo hizo.',
      'Llovió suavecito {lluvia}, salió el sol, y el trigo creció alto y dorado. —¿Quién me ayuda a cortar el trigo? —Yo no, yo no, yo no —respondieron los tres. Y la gallinita lo cortó ella sola.',
      'Después llevó el trigo al molino {pasos} para hacer harina, y luego encendió el horno para hacer pan. Cada vez preguntaba quién la ayudaba, y cada vez le respondían lo mismo: —Yo no.',
      'Cuando el pan salió del horno, el olor llegó a toda la granja. La campana de la cocina sonó {campana}, y la gallinita preguntó: —¿Quién me ayuda a comer este pan? —¡Yo! —dijo el perro. —¡Yo! —dijo el gato. —¡Yo! —dijo el pato.',
      '—Ustedes no me ayudaron a sembrar, ni a cortar, ni a hacer el pan —dijo la gallinita—. Pero voy a compartirlo, si la próxima vez todos me ayudan. Los tres amigos bajaron la cabeza y dijeron: —Prometido.',
      'Y la siguiente vez que la gallinita encontró trigo, todos trabajaron juntos, y el pan les quedó más rico que nunca. Porque cuando todos ayudan, todo sale mejor. {aplausos}'
    ]
  },
  {
    slug: 'la-semilla-de-tomas',
    title: 'La semilla de Tomás',
    author: 'Lunita',
    summary: 'Tomás planta una semilla y aprende a esperar.',
    category: 'Naturaleza',
    age_min: 2, age_max: 7, minutes: 4,
    emoji: '🌱', color: '#6bb85a', sort_order: 160,
    content: [
      'Un día, la abuela de Tomás le regaló una semilla pequeñita y café. —Si la cuidas con cariño —le dijo—, se convertirá en algo maravilloso. Tomás la sembró en una maceta junto a la ventana.',
      'A la mañana siguiente, Tomás corrió a ver la maceta. No había nada. Al otro día, tampoco. —Abuela, mi semilla no hace nada —dijo un poco triste. —Las semillas trabajan en silencio, debajo de la tierra —respondió la abuela—. Hay que tener paciencia.',
      'Así que Tomás la regó cada día con su regadera {agua}, le cantaba canciones y le contaba cómo le había ido en el colegio. Y una noche, mientras llovía afuera {lluvia} y sonaba un trueno lejano {trueno}, la semilla despertó.',
      'Al día siguiente, Tomás vio algo increíble: ¡un brote verde y chiquito asomaba de la tierra! Dio saltos de alegría y llamó a toda la familia para verlo.',
      'Pasaron las semanas. El brote creció, le salieron hojas, luego un tallo fuerte, y un día apareció un botón redondo y cerrado. Los pájaros se posaban en la ventana a mirarlo {pajaros}.',
      'Una mañana, el botón se abrió despacito y apareció un girasol amarillo, enorme y brillante {magia}, que miraba al sol igual que Tomás miraba a su abuela.',
      'Tomás guardó las semillas de su girasol para regalarlas a sus amigos. Porque había aprendido que las cosas bonitas necesitan tiempo, cariño y un poquito de paciencia. {aplausos}'
    ]
  }
];
