document.addEventListener('DOMContentLoaded', () => {
    // State
    const state = {
        dignity: 50,
        energy: 80,
        redGems: 0,
        awaitingThemis: false,
        geminiApiKey: localStorage.getItem('themis_gemini_key') || '',
        cadetProfile: {
            name: '',
            age: '',
            gender: '',
            institution: ''
        },
        history: JSON.parse(localStorage.getItem('themis_cadet_history') || '[]')
    };

    // DOM Elements
    const chatHistory = document.getElementById('chat-history');
    const userInput = document.getElementById('user-input');
    const btnSend = document.getElementById('btn-send');
    const btnMic = document.getElementById('btn-mic');
    const btnRestart = document.getElementById('btn-restart');

    const dignityBar = document.getElementById('dignity-bar');
    const energyBar = document.getElementById('energy-bar');
    const gems = document.querySelectorAll('.gem');
    const crisisOverlay = document.getElementById('crisis-overlay');

    const valDignity = document.getElementById('val-dignity');
    const valEnergy = document.getElementById('val-energy');
    const valReactivity = document.getElementById('val-reactivity');

    // Settings Modal Elements
    const btnSettings = document.getElementById('btn-settings');
    const settingsOverlay = document.getElementById('settings-overlay');
    const btnCloseSettings = document.getElementById('btn-close-settings');
    const btnSaveSettings = document.getElementById('btn-save-settings');
    const apiKeyInput = document.getElementById('api-key-input');
    const settingsStatus = document.getElementById('settings-status');

    // History Modal Elements
    const btnHistory = document.getElementById('btn-history');
    const btnChangeCadetHud = document.getElementById('btn-change-cadet-hud');
    const historyOverlay = document.getElementById('history-overlay');
    const btnCloseHistory = document.getElementById('btn-close-history');
    const historyFeedContainer = document.getElementById('history-feed-container');
    const btnResetSimulator = document.getElementById('btn-reset-simulator');

    // Navigation / Deck Elements
    const deckOptions = document.querySelectorAll('.deck-option');
    const deckPanel = document.getElementById('deck-panel');
    const inputSection = document.getElementById('card-input-section');
    const lblSelectedDeck = document.getElementById('lbl-selected-deck');
    const inputCardNum = document.getElementById('card-number');
    const btnLoadCard = document.getElementById('btn-load-card');
    const btnChangeCard = document.getElementById('btn-change-card');

    // View Elements
    const viewSelector = document.getElementById('deck-selector-view');
    const viewActive = document.getElementById('active-scenario-view');

    // Scenario Layout Elements
    const scDeckTitle = document.getElementById('scenario-deck-title');
    const scIdBadge = document.getElementById('scenario-id-badge');
    const scImgContainer = document.getElementById('scenario-img-container');
    const scTitle = document.getElementById('scenario-title');
    const scDesc = document.getElementById('scenario-desc');
    const scObjBox = document.getElementById('scenario-objective-box');
    const scObjText = document.getElementById('scenario-objective-text');

    // Onboarding Elements
    const onboardingOverlay = document.getElementById('onboarding-overlay');
    const registrationForm = document.getElementById('registration-form');

    // Registration Logic
    registrationForm.addEventListener('submit', (e) => {
        e.preventDefault();
        state.cadetProfile.name = document.getElementById('cadet-name').value.trim();
        state.cadetProfile.age = document.getElementById('cadet-age').value.trim();
        state.cadetProfile.gender = document.getElementById('cadet-gender').value;
        state.cadetProfile.institution = document.getElementById('cadet-institution').value.trim();

        // Optional: save to local storage for returning users
        localStorage.setItem('themis_cadet_profile', JSON.stringify(state.cadetProfile));

        // Hide onboarding
        onboardingOverlay.classList.remove('active');

        // Welcome message in chat
        const welcomeMsg = document.createElement('div');
        welcomeMsg.className = 'message system-msg';
        welcomeMsg.innerHTML = `
            <div class="msg-icon"><i data-lucide="cpu"></i></div>
            <div class="msg-content">
                <strong>THEMIS 3.0 ONLINE</strong>
                <p>Bienvenido/a Oficial ${state.cadetProfile.name}. Evaluación de Agente Iniciada. Protocolos activos para ${state.cadetProfile.institution}.
                    Selecciona un MAZO para comenzar tu entrenamiento táctico.</p>
            </div>
        `;
        chatHistory.appendChild(welcomeMsg);
        lucide.createIcons();
        scrollToBottom();
    });

    // Load profile if exists
    const savedProfile = localStorage.getItem('themis_cadet_profile');
    if (savedProfile) {
        try {
            const profile = JSON.parse(savedProfile);
            document.getElementById('cadet-name').value = profile.name;
            document.getElementById('cadet-age').value = profile.age;
            document.getElementById('cadet-gender').value = profile.gender;
            document.getElementById('cadet-institution').value = profile.institution;
        } catch (e) { console.error(e); }
    }

    // MOCK DATA: Base de Datos de Mazos
    const DECK_DATABASE = {
        SER: {
            name: "El SER",
            icon: "brain",
            colorClass: "theme-SER",
            cards: {
                "01": { title: `El Uniforme en el Barrio`, desc: `Vas uniformado rumbo a la academia. En tu colonia, un vecino te grita frente a tus amigos: “Ya te crees mucho con ese uniforme”. Tus amigos se ríen. Sientes calor en el rostro. Orgullo y enojo chocan dentro de ti. Sabes que cualquier reacción tuya será observada. [DETONADOR KAIROS]: ¿Qué parte de tu identidad se siente atacada: la persona o el uniforme? ¿Responderías para defender tu ego o para proteger tu dignidad? [Foco Sociocognitivo: Identidad y ego institucional] [Marco Implícito: Cortina (dignidad), Jiménez Bautista (paz neutra)]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "02": { title: `La Trampa en el Examen`, desc: `Un compañero que admiras te pasa discretamente las respuestas de un examen difícil. Te susurra: “Todos lo hacen. No seas ingenuo”. Si lo rechazas, puedes quedar como soberbio. Si aceptas, traicionas el mérito que exige portar el uniforme. [DETONADOR KAIROS]: ¿Estás buscando pertenecer o merecer? ¿Qué tipo de policía se forma cuando normaliza pequeñas faltas? [Foco Sociocognitivo: Integridad ética vs presión de grupo] [Marco Implícito: ISO 18788 (integridad), Cortina (ética mínima)]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "03": { title: `El Agotamiento Físico`, desc: `Llevas una semana de adiestramiento intenso. Tienes una hora libre. Tu cuerpo pide descanso. Tu mente te dice: “Entrena más si quieres destacar”. Temes que descansar sea visto como debilidad. [DETONADOR KAIROS]: ¿Estás entrenando para servir mejor o para demostrar que eres invencible? ¿Reconocer límites es debilidad… o inteligencia? [Foco Sociocognitivo: Autorregulación y autocuidado] [Marco Implícito: Liderazgo Sociocognitivo (autorregulación)]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "04": { title: `Crítica Pública`, desc: `Un instructor te corrige con tono rudo frente a todos por un error menor en protocolo. Sientes humillación. Parte de ti quiere demostrarle que exagera. Otra parte quiere callar y endurecerte. [DETONADOR KAIROS]: ¿Tu reacción buscará revancha, sumisión o aprendizaje? ¿Cómo transformas una herida de ego en crecimiento profesional? [Foco Sociocognitivo: Gestión del ego y resiliencia] [Marco Implícito: Galtung (violencia cultural simbólica)]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "05": { title: `Duda Vocacional`, desc: `Después de una clase sobre riesgos reales en calle, te preguntas en silencio: “¿Y si no soy lo suficientemente fuerte para esto?” No lo dices. Temes que te llamen débil. [DETONADOR KAIROS]: ¿Ser fuerte significa no sentir miedo? ¿Qué necesita tu vocación: dureza o conciencia? [Foco Sociocognitivo: Vulnerabilidad y autenticidad] [Marco Implícito: Paz neutra (racionalidad emocional)]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "06": { title: `El Compañero en Crisis`, desc: `Encuentras a un cadete llorando en los baños. Dice que problemas familiares lo están superando. El pase de lista es en cinco minutos. Si te quedas, llegas tarde. Si te vas, lo dejas solo. [DETONADOR KAIROS]: ¿La disciplina excluye la compasión? ¿Qué pesa más: el reglamento o el ser humano? [Foco Sociocognitivo: Empatía práctica] [Marco Implícito: Zehr (¿quién necesita qué?)]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "07": { title: `Prejuicio Interno`, desc: `Escuchas a compañeros burlarse de un grupo vulnerable que estudiarán hoy en Derechos Humanos. Las bromas generan risas. No participar te puede aislar. [DETONADOR KAIROS]: ¿El silencio es neutral… o es complicidad? ¿Qué violencia cultural se está sembrando aquí? [Foco Sociocognitivo: Violencia cultural] [Marco Implícito: Galtung]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "08": { title: `Tentación del Poder`, desc: `Un familiar te pide que uses tu “influencia como cadete” para evitarle una multa. Dice: “Para eso sirve tener contactos”. Te sonríe con confianza. [DETONADOR KAIROS]: ¿El uniforme es un privilegio personal o un servicio público? ¿Dónde comienza la corrupción: en grandes actos o en pequeños favores? [Foco Sociocognitivo: Integridad vs lealtad familiar] [Marco Implícito: ISO 18788, Cortina]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "09": { title: `Manejo del Miedo`, desc: `Mañana será tu primera práctica con ciudadanos reales. Sientes un nudo en el estómago. Imaginaste portar el uniforme con seguridad, no con ansiedad. [DETONADOR KAIROS]: ¿Qué haces con el miedo: lo niegas, lo escondes o lo transformas? ¿Puede el miedo volverse prudencia? [Foco Sociocognitivo: Autorregulación emocional] [Marco Implícito: Liderazgo Sociocognitivo]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "10": { title: `Creatividad ante la Orden`, desc: `Durante un ejercicio restaurativo, el instructor impone una dinámica que consideras injusta para uno de los compañeros. Nadie cuestiona. Proponer alternativa puede interpretarse como indisciplina. [DETONADOR KAIROS]: ¿Obedecer siempre es lealtad? ¿Cómo cuestionar sin romper el respeto? [Foco Sociocognitivo: Agencia personal y pensamiento crítico] [Marco Implícito: Pesqueira (mediación asociativa), ISO 18788 (proporcionalidad)]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "11": { title: `El Apodo`, desc: `Escuchas que varios compañeros llaman a un instructor estricto con un apodo degradante. Las burlas generan cohesión en el grupo. Tú también has sentido molestia hacia ese mando. Reír te integra. Cuestionar te expone. [DETONADOR KAIROS]: ¿La burla es una descarga inocente o una forma de violencia cultural? ¿Qué tipo de liderazgo estás ensayando cuando normalizas la humillación? [Foco Sociocognitivo: Violencia simbólica y pertenencia] [Violencia presente: Cultural] [Marco implícito: Galtung, Cortina]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "12": { title: `La Fuga del Sarcasmo`, desc: `Durante una práctica, un ciudadano hace una pregunta básica que consideras obvia. Te mira con nerviosismo. Sientes el impulso de responder con ironía para marcar autoridad. Tus compañeros observan. [DETONADOR KAIROS]: ¿El sarcasmo educa… o castiga? ¿Estás usando el lenguaje como puente o como tolete verbal? [Foco Sociocognitivo: Uso del lenguaje como poder] [Violencia presente: Verbal / psicológica] [Marco implícito: Pesqueira (hospitalidad verbal), Zehr]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "13": { title: `Indiferencia ante el Dolor`, desc: `En una simulación, una persona llora porque perdió documentos importantes. Tus compañeros dicen: “Siempre exageran”. Tú sientes cansancio y ganas de terminar rápido. [DETONADOR KAIROS]: ¿La fatiga justifica la indiferencia? ¿En qué momento el dolor ajeno deja de importarte? [Foco Sociocognitivo: Fatiga de compasión] [Violencia presente: Omisión / deshumanización] [Marco implícito: Zehr, Liderazgo Sociocognitivo]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "14": { title: `El Lenguaje de Poder`, desc: `En una detención simulada, notas que elevas la voz más de lo necesario. El “detenido” obedece rápido. Sientes una breve satisfacción al imponer control. Nadie te corrige. [DETONADOR KAIROS]: ¿Estás garantizando seguridad… o alimentando tu necesidad de dominio? ¿La obediencia por miedo es estabilidad o violencia latente? [Foco Sociocognitivo: Autoritarismo interior] [Violencia presente: Directa (psicológica)] [Marco implícito: Galtung, ISO 18788]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "15": { title: `Prejuicio de Apariencia`, desc: `Un nuevo cadete tiene tatuajes visibles y un estilo distinto al tuyo. Sin notarlo, le hablas con mayor rudeza. Te justificas diciendo que “hay que marcar límites”. [DETONADOR KAIROS]: ¿Estás evaluando conductas o proyectando estereotipos? ¿Qué violencia cultural estás reproduciendo sin darte cuenta? [Foco Sociocognitivo: Sesgo implícito] [Violencia presente: Cultural] [Marco implícito: Galtung, Cortina]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "16": { title: `La Queja Familiar`, desc: `En casa te dicen que últimamente hablas de forma seca y autoritaria. Te molesta la observación. Piensas: “Así es como debe hablar un policía”. Notas distancia emocional. [DETONADOR KAIROS]: ¿Estás construyendo carácter… o levantando un muro? ¿La firmeza requiere frialdad? [Foco Sociocognitivo: Fuga de rol] [Violencia presente: Relacional] [Marco implícito: Paz Neutra, Liderazgo Sociocognitivo]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "17": { title: `Silencio Cómplice`, desc: `Un mando hace un comentario sexista sobre una compañera. El grupo ríe con incomodidad. Tú no compartes la broma, pero guardas silencio. [DETONADOR KAIROS]: ¿El silencio protege tu seguridad o legitima la violencia cultural? ¿Qué costo tiene intervenir… y qué costo tiene callar? [Foco Sociocognitivo: Coraje moral] [Violencia presente: Cultural / simbólica] [Marco implícito: Galtung, Cortina]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "18": { title: `Cansancio y Cortesía`, desc: `Después de un turno de 24 horas, un ciudadano te pide indicaciones. Tu cuerpo está exhausto. Respondes de forma seca y sin contacto visual. Él se aleja confundido. [DETONADOR KAIROS]: ¿La dignidad del otro depende de tu nivel de energía? ¿En qué momento el agotamiento se convierte en maltrato sutil? [Foco Sociocognitivo: Autogestión bajo fatiga] [Violencia presente: Micro-violencia relacional] [Marco implícito: ISO 18788, Cortina]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "19": { title: `El “Tú” y el “Usted”`, desc: `En una práctica con jóvenes, dudas si hablarles de “tú” para parecer cercano. Uno te mira con desconfianza. Sientes que tu tono puede marcar distancia o respeto. [DETONADOR KAIROS]: ¿La cercanía es autenticidad o invasión? ¿Cómo se equilibra autoridad con reconocimiento mutuo? [Foco Sociocognitivo: Comunicación y dignidad] [Violencia presente: Potencial simbólica] [Marco implícito: Pesqueira, Cortina]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "20": { title: `Revisión de Bitácora`, desc: `Al leer tu reporte, notas frases como: “Sujetos conflictivos”, “persona problemática”, “individuo agresivo”. Te preguntas si describiste hechos… o juicios. [DETONADOR KAIROS]: ¿Tu lenguaje documenta la realidad o la construye? ¿Qué impacto tiene una palabra cuando se convierte en registro oficial? [Foco Sociocognitivo: Narrativa institucional] [Violencia presente: Cultural / estructural (etiquetación)] [Marco implícito: Galtung, ISO 18788]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "21": { title: `El Meme`, desc: `En el grupo privado de tu generación comparten un meme ridiculizando la apariencia de un ciudadano atendido en práctica. Muchos reaccionan con risas. Tú también sonríes. Sabes que esa persona nunca verá el chat… pero tú sí. [DETONADOR KAIROS]: ¿El anonimato digital reduce tu responsabilidad ética? ¿Qué ocurre con tu humanidad cuando el otro se convierte en objeto de entretenimiento? [Foco Sociocognitivo: Deshumanización digital] [Violencia presente: Cultural / simbólica]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "22": { title: `La Fuga del “Ellos”`, desc: `En un informe te descubres escribiendo: “Ellos siempre reaccionan así”. Te refieres a un grupo vulnerable. La frase fluye sin que la cuestiones. [DETONADOR KAIROS]: ¿Estás describiendo conductas individuales… o reforzando una frontera invisible? ¿Cuándo el lenguaje construye exclusión estructural? [Foco Sociocognitivo: Violencia estructural en narrativa] [Violencia presente: Cultural / estructural]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "23": { title: `Autoritarismo Interior`, desc: `En una simulación, das una orden firme. El “civil” obedece inmediatamente. Sientes una descarga de satisfacción: el uniforme funciona. Nadie te cuestiona. [DETONADOR KAIROS]: ¿Te satisface la obediencia… o la cooperación? ¿En qué momento el poder deja de ser servicio y se convierte en dominio? [Foco Sociocognitivo: Placer en el control] [Violencia presente: Potencial directa]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "24": { title: `El Tolete Verbal`, desc: `Un ciudadano te insulta con desprecio. Respondes usando una frase técnicamente correcta, pero cargada de ironía para dejarlo en ridículo sin violar el reglamento. Tus compañeros aprueban con una sonrisa. [DETONADOR KAIROS]: ¿Cumplir la norma basta para preservar la dignidad? ¿Se puede humillar legalmente? [Foco Sociocognitivo: Violencia bajo cobertura técnica] [Violencia presente: Psicológica / simbólica]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "25": { title: `Castigo o Restauración`, desc: `En un conflicto de dormitorios, el instructor propone sanción colectiva. Tú intuyes que un círculo restaurativo podría sanar la tensión. Pero proponerlo puede hacerte ver “idealista”. [DETONADOR KAIROS]: ¿Te mueve la justicia o el miedo a parecer ingenuo? ¿Qué modelo de autoridad quieres reproducir? [Foco Sociocognitivo: Coraje restaurativo] [Violencia presente: Estructural (castigo indiscriminado)]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "26": { title: `Indiferencia Encubierta`, desc: `Un compañero te confiesa que está pensando abandonar la academia. Mientras habla, revisas tu celular. Asientes sin escuchar realmente. Horas después te enteras de que tuvo una crisis emocional fuerte. [DETONADOR KAIROS]: ¿La indiferencia también es una forma de violencia? ¿Qué responsabilidad tienes sobre lo que decides no ver? [Foco Sociocognitivo: Omisión ética] [Violencia presente: Relacional / estructural]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "27": { title: `Neutralizar el Chisme`, desc: `Compañeros desacreditan a un instructor que habló sobre Paz Positiva. Dicen que “eso no sirve en la calle”. Notas cómo el grupo refuerza una narrativa de dureza. [DETONADOR KAIROS]: ¿Estás defendiendo una identidad fuerte… o una identidad reactiva? ¿Qué paradigma está ganando terreno dentro de ti? [Foco Sociocognitivo: Cultura institucional reactiva] [Violencia presente: Cultural]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "28": { title: `El Gesto Despectivo`, desc: `En una simulación de revisión, tocas las pertenencias de una persona en situación de calle. Haces un gesto de desagrado casi imperceptible. Nadie lo menciona. La persona lo nota. [DETONADOR KAIROS]: ¿La dignidad depende del estatus social? ¿Qué comunica tu cuerpo cuando tu boca guarda silencio? [Foco Sociocognitivo: Comunicación no verbal y aporofobia] [Violencia presente: Cultural / simbólica]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "29": { title: `Fracaso y Vergüenza`, desc: `Cometes un error grave en un ejercicio de mediación. El instructor te reprueba frente al grupo. Sientes vergüenza y ganas de endurecerte para que “no vuelva a pasar”. Te preguntas si volverte más frío te protegerá del fracaso. [DETONADOR KAIROS]: ¿El error te invita a aprender… o a blindarte emocionalmente? ¿Qué tipo de policía nace de la vergüenza no procesada? [Foco Sociocognitivo: Gestión del fracaso] [Violencia presente: Interiorizada]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` },
                "30": { title: `La Apertura en el Círculo`, desc: `Se convoca un Círculo Restaurativo generacional. La invitación es clara: compartir una debilidad real. Sientes resistencia. Mostrar vulnerabilidad puede alterar tu imagen. El silencio sería cómodo. [DETONADOR KAIROS]: ¿El liderazgo nace de la invulnerabilidad… o de la autenticidad? ¿Qué temes perder si muestras tu humanidad? [Foco Sociocognitivo: Vulnerabilidad como fuerza] [Violencia presente: Cultural (masculinidad rígida / dureza obligatoria)]`, objective: `Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional.` }
            }
        },
        FAM: {
            name: "FAMILIA",
            icon: "home",
            colorClass: "theme-FAM",
            cards: {
                "01": { title: `El Regreso Exhausto`, desc: `Llegas a casa después de un turno de 24 horas. Estás físicamente roto y emocionalmente blindado. Tu pareja te reclama: "Nunca estás, y cuando estás, pareces ausente". Sientes un impulso de gritar que tú eres quien trae el sustento enfrentando riesgos. [DETONADOR KAIROS]: ¿El agotamiento justifica la frialdad? ¿Cómo te quitas el "uniforme emocional" antes de entrar a casa? [Foco Sociocognitivo: Descompresión de rol y hospitalidad doméstica]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "02": { title: `La Cena Interrumpida`, desc: `Estás en la primera cena familiar en semanas. Recibes un mensaje de tu mando exigiéndote presentarte "de apoyo" para un operativo no urgente. Si no vas, te arriesgas a que te etiqueten como "falto de compromiso". Tu hij@ te mira decepcionado. [DETONADOR KAIROS]: ¿Dónde está la línea entre la vocación y la autoexplotación? ¿Qué promesa vas a romper hoy: la institucional o la afectiva? [Foco Sociocognitivo: Límites éticos entre institución y familia]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "03": { title: `El Secreto Operativo`, desc: `Tuviste un enfrentamiento traumático en tu turno. Llegas a casa temblando imperceptiblemente. Tu pareja pregunta qué pasó. Sabes que contar los detalles crudos le pasará el trauma a tu familia, pero callar te aísla completamente de ellos. [DETONADOR KAIROS]: ¿El silencio protege a tu familia o construye una pared de cristal entre ustedes? ¿Cómo compartes el impacto emocional sin transferir el terror? [Foco Sociocognitivo: Gestión del trauma vicario en el núcleo familiar]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "04": { title: `La Discusión de Tráfico`, desc: `Vas manejando con tu familia el día de descanso. Un conductor se te cierra agresivamente, casi causando un accidente, y te insulta frente a tus hijos. Tu primer instinto, entrenado para la calle, es bajar del auto y confrontarlo para "neutralizar la amenaza y defender tu honor". [DETONADOR KAIROS]: ¿Reaccionas como el policía ofendido o como el padre/madre que modela la paz? ¿Estás enseñando a tus hijos a desescalar o a combatir? [Foco Sociocognitivo: Control de impulsos combativos en espacios civiles-familiares]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "05": { title: `Autoritarismo Trasplantado`, desc: `Tu hijo adolescente rompe una regla de la casa. Escuchas el tono de tu propia voz mientras lo regañas: estás usando comandos verbales cortos, volumen alto y postura de intimidación física, exactamente como lo harías con un infractor en la calle. [DETONADOR KAIROS]: ¿Tu hogar se ha convertido en una extensión de tu jurisdicción policial? ¿Puedes aplicar disciplina sin usar el miedo como herramienta pedagógica? [Foco Sociocognitivo: Filtración de violencia estructural al modelo de crianza]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "06": { title: `Preocupación Asfixiante`, desc: `Tus padres o pareja ven en las noticias que hay disturbios graves en la zona que patrullas. Te llaman incesantemente, llorando, pidiéndote que renuncies. Ese nivel de pánico te distrae operativamente y te genera enojo porque te hace sentir débil frente a tus compañeros. [DETONADOR KAIROS]: ¿El miedo de los que te aman es un estorbo o es el ancla de tu humanidad? ¿Cómo los tranquilizas sin mentirles sobre el riesgo real? [Foco Sociocognitivo: Mediación empática del pánico familiar transferido]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "07": { title: `El Desprecio Social en Casa`, desc: `En una reunión familiar extendida, un cuñado comenta: "Todos los policías son corruptos y abusadores, ustedes no sirven para nada". Lo dice de broma, pero la agresión es clara. Tu hijo pequeño escucha atento esperando tu reacción. [DETONADOR KAIROS]: ¿Cómo defiendes tu vocación sin confirmar su estereotipo violento? ¿Cómo educas en medio del insulto? [Foco Sociocognitivo: Resiliencia ante la violencia cultural y estigmatización en el círculo íntimo]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "08": { title: `La Petición Irregular`, desc: `Un primo te pide que le "investigues las placas" del nuevo novio de su exesposa, usando el sistema de la corporación. Argumenta lealtad de sangre: "La familia es primero, no pasa nada". [DETONADOR KAIROS]: ¿La lealtad familiar justifica la corrupción institucional, por mínima que sea? ¿Cómo estableces límites infranqueables sin destruir tus lazos afectivos? [Foco Sociocognitivo: Confrontación de la ética profesional vs. lealtad tribal]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "09": { title: `El Cinturón de Herramientas`, desc: `Llegas a casa y dejas tu fornitura con el arma de cargo sobre la mesa del comedor, como haces siempre. Tienes dolor de cabeza, estás exhausto. Tu hijo de 6 años se acerca curioso a tocar la funda. [DETONADOR KAIROS]: ¿Has normalizado tanto el peligro que metes la herramienta de guerra al espacio de paz? ¿La rutina mata la prevención? [Foco Sociocognitivo: Desensibilización al riesgo y normalización de la letalidad en el hogar]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "10": { title: `El Sueldo Injusto`, desc: `Fin de mes. Pese a las jornadas agotadoras, el dinero no alcanza. Tu pareja sugiere con frustración que "deberías aprovechar tu puesto como hacen otros", insinuando que aceptes sobornos o pequeñas mordidas para mejorar la calidad de vida de tu familia. [DETONADOR KAIROS]: ¿El amor y la provisión familiar son excusa válida para la degradación moral? ¿Cómo proteges tu integridad cuando la tentación viene de quien amas? [Foco Sociocognitivo: Resistencia a la corrupción estimulada por precariedad y presión familiar]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "11": { title: `Fiesta y Uniforme`, desc: `Asistes a una celebración familiar. Notas que tus tíos, que antes bromeaban contigo, ahora actúan con reserva fingida, miedo y desconfianza sutil porque "ya eres policía". Te sientes excluido emocionalmente de tu propia sangre. [DETONADOR KAIROS]: ¿El uniforme que elegiste portar te condena a la soledad social crónica? ¿Cómo reconstruyes puentes de confianza para desmitificar tu rol? [Foco Sociocognitivo: Gestión del aislamiento social y reconstrucción de la identidad civil]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "12": { title: `El Llanto no Permitido`, desc: `Acabas de presenciar un evento terrible en servicio (un accidente con infantes). Llegas a casa y te encierras en el baño a llorar en silencio para que nadie te escuche. Tu hijo toca la puerta y te pregunta si estás bien. [DETONADOR KAIROS]: ¿La vulnerabilidad te hace un "mal policía" frente a los ojos de tu familia? ¿Puedes enseñar a tu hijo que la fuerza real incluye procesar el dolor? [Foco Sociocognitivo: Desarticulación de la masculinidad hegemónica / dureza tóxica y aceptación del duelo]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "13": { title: `Comparación Hiriente`, desc: `Durante una discusión de pareja por tu falta de tiempo, te lanzan la frase: "¿Para qué te matas por ellos? La institución ni te valora y si te pasa algo, al día siguiente ponen a otro. ¡A nosotros sí nos haces falta!". [DETONADOR KAIROS]: ¿Es esto violencia psicológica o un grito desesperado de abandono? ¿Cómo validas su dolor sin renunciar a tu sentido de propósito? [Foco Sociocognitivo: Mediación de crisis de expectativas y valoración del servicio vs vida personal]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "14": { title: `El Amigo de Ocasión`, desc: `Un amigo lejano de la juventud te vuelve a buscar tras años de silencio, ahora que sabe que estás en posiciones de mando. Es súper amable en cenas familiares, hasta que un día te insinúa si puedes "escoltar" un cargamento comercial suyo "para evitar problemas". [DETONADOR KAIROS]: ¿Distinguir afecto real de interés utilitario corrosivo? ¿Identificas la violencia estructural (narcocultura/corrupción) disfrazada de familiaridad? [Foco Sociocognitivo: Agudeza para identificar la manipulación instrumental mediante lazos afectivos]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "15": { title: `Estrés Transferido a la Mascota`, desc: `Estás teniendo una discusión telefónica tensa con tu mando. El perro de la casa se acerca a pedir atención y ladra fuerte. Tu reacción instintiva es patearlo o gritarle con una agresividad totalmente desproporcionada. Tu familia te mira aterrada. [DETONADOR KAIROS]: ¿Estás canalizando la violencia de la calle y la estructura hacia el eslabón más débil de tu hogar? ¿Ves en los ojos de tu familia el reflejo de tu propia violencia desplazada? [Foco Sociocognitivo: Conciencia instantánea de la violencia proyectada / desplazada al entorno seguro]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "16": { title: `Crisis de Identidad del Hijo`, desc: `Tu hijo adolescente, buscando rebelión y pertenencia a un grupo escolar, empieza a usar ropa y lenguaje asociado a pandillas o narcocultura local, justo a los grupos con los que confrontas en servicio. Él te dice: "A mis amigos les da asco lo que haces". [DETONADOR KAIROS]: ¿Afrontas esta crisis como policía o como padre? ¿Su provocación logrará que uses autoridad represiva en casa o usarás hospitalidad verbal para indagar su dolor de fondo? [Foco Sociocognitivo: Intersección del Conflicto Generacional vs Cultura de Violencia del entorno]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "17": { title: `Vigilancia Paranoica`, desc: `La constante exposición al peligro te ha llevado a colocar cámaras dentro y fuera de tu casa, revisar los celulares de tus hijos y vigilar obsesivamente los horarios de tu pareja por "seguridad". Ellos te acusan de asfixiarlos y vivir como prisioneros de tu paranoia operativa. [DETONADOR KAIROS]: ¿La prevención justifica la destrucción del derecho a la privacidad y confianza de tus seres queridos? ¿Estás transformando el hogar en una prisión de máxima seguridad emocional? [Foco Sociocognitivo: Identificación de la distorsión cognitiva profesional aplicada al control familiar extremo]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "18": { title: `Enfermedad y Ausencia`, desc: `Tu hijo tiene fiebre muy alta en la madrugada. Tienes una guardia de honor obligatoria en unas horas que define una promoción clave en tu carrera, con mandos altos presentes. No tienes relevo para la guardia y no tienes quién cuide a tu hijo de la forma adecuada. Tu pareja, si existe, está fuera o incapacitada también. [DETONADOR KAIROS]: ¿Si fallas a la institución eres mal elemento; si fallas en casa eres un padre/madre ausente. ¿Amas a alguien por encima de tu prestigio? ¿La institución tiene la compasión que tú le exiges al ciudadano en la calle? [Foco Sociocognitivo: Desgarrador choque frontal entre la inmaculada lealtad institucional y la urgente lealtad familiar primaria en situación límite]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "19": { title: `Celebración Vacía`, desc: `Es tu cumpleaños o aniversario de bodas. Te preparan una fiesta sorpresa familiar entrañable. Tu cuerpo está ahí pero tu mente está reviviendo obsesivamente en bucle una intervención policial donde casi mueres hace tres días. Tienes ataques de ansiedad interna que disimulas con silencio y evadiendo a todos, aislado con tu bebida en un rincón oscuro de tu propia celebración. [DETONADOR KAIROS]: ¿Por fingir dureza prefieres arruinar el amor con indiferencia muda? ¿El peso de mantenerte invulnerable ante tus camaradas te forzará a pudrir las entrañas de los momentos felices de tu hogar por represión crónica del TEPT (Trastorno de Estrés Postraumático)? [Foco Sociocognitivo: Disonancia radical extrema afectiva e invasión mental del trauma no tratado silenciado anulando momentos base familiares de sanaduría emocional y conexión profunda comunitaria vital indispensable.]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "20": { title: `Promesas Rotas`, desc: `Prometiste llevar a tu hijo a un evento importante escolar. De nuevo, un operativo encubierto urgente te lo impide en el último segundo. Recibes un mensaje de él: "Ya sabía que no vendrías, siempre pasa igual." [DETONADOR KAIROS]: ¿El deber justifica el daño colateral íntimo crónico? [Foco Sociocognitivo: Gestión del daño emocional infantil]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "21": { title: `La Llamada en la Madrugada`, desc: `Suena el teléfono a las 3 a.m. No es la comandancia, es el colegio de tu hijo avisando de un problema conductual grave relacionado con violencia contra un compañero arrastrando de la calle el concepto del "poder". [DETONADOR KAIROS]: ¿Tus actos o tu ausencia están criando al ciudadano que mañana tú arrestarías? [Foco Sociocognitivo: Responsabilidad parental]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "22": { title: `El Amigo Inconveniente`, desc: `Descubres que un viejo amigo de la familia tiene vínculos claros, aunque discretos, con el crimen local. Él siempre fue como un hermano para ti y ayuda a tus padres. Tienes que tomar una decisión. [DETONADOR KAIROS]: ¿Rompes el vínculo y pareces un verdugo en tu casa, o miras a otro lado e inicias tu podredumbre ética? [Foco Sociocognitivo: Conflicto extremo de lealtad]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "23": { title: `El Silencio Sepulcral`, desc: `Una semana completa de turno brutal. Tus hijos ya se acuestan sin darte buenas noches, acostumbrados a tu fatiga. Tu pareja no te pregunta cómo te fue. Has logrado la normalización de tu ausencia estando presente. [DETONADOR KAIROS]: ¿La "paz" del silencio en casa es respeto a tu cansancio o es la defunción de la comunicación en pareja? [Foco Sociocognitivo: Comunicación de alto riesgo íntima]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "24": { title: `Violencia Económica Inducida`, desc: `Te congelan el salario por un error burocrático de meses. La desesperación entra a la casa, empiezan las deudas. Tu estrés te hace extremadamente controlador y agresivo con los gastos mínimos del hogar. [DETONADOR KAIROS]: ¿La frustración institucional te dio permiso de convertirte en un tirano económico con quienes dependen de ti? [Foco Sociocognitivo: Gestión de ira económica]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "25": { title: `El Testamento del Cadete`, desc: `Antes de un despliegue de altísimo riesgo, elaboran cartas de despedida por protocolo preventivo en la academia secreta ante incidentes máximos potenciales en escenarios reales simulados altamente mortales (infiltración). Se la das a tu madre. Ella entra en crisis de pánico permanente que afecta su salud cardiovascular. [DETONADOR KAIROS]: ¿Tu elección profesional la asesinó a ella primero de miedo puro antes de que alguien lo haga contigo en las calles de la ciudad central en caos real hoy? [Foco Sociocognitivo: Trauma infligido indirecto]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "26": { title: `Burla Pública`, desc: `En una reunión familiar haces un comentario sarcástico sobre un error pasado de tu hermano. Todos ríen. Él también sonríe… pero baja la mirada. [DETONADOR KAIROS]: ¿La risa colectiva diluye la humillación individual? ¿El humor puede ser una forma de violencia cultural? [Violencia presente: Psicológica / simbólica]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "27": { title: `Frialdad Aprendida`, desc: `Después de varios conflictos decides que “lo mejor es no sentir tanto”. Respondes con neutralidad calculada ante cualquier emoción intensa. Tu familia comienza a decir que te estás volviendo “de piedra”. [DETONADOR KAIROS]: ¿La neutralidad es madurez… o anestesia? ¿Qué tipo de paz produce la desconexión emocional? [Violencia presente: Auto-violencia emocional / relacional]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "28": { title: `Comparación Destructiva`, desc: `Le dices a tu pareja: “En la academia hay personas que sí saben escuchar”. La comparación queda suspendida en el aire. [DETONADOR KAIROS]: ¿Estás buscando mejorar el vínculo… o disminuir al otro? ¿La comparación fortalece o fractura la autoestima? [Violencia presente: Psicológica directa]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "29": { title: `La Amenaza de Ausencia`, desc: `En una discusión dices: “Si esto sigue así, mejor me concentro solo en mi carrera”. No es una ruptura explícita. Pero la amenaza está implícita. [DETONADOR KAIROS]: ¿Estás poniendo límites… o utilizando abandono como herramienta de presión? ¿Qué diferencia hay entre autonomía y castigo? [Violencia presente: Chantaje relacional]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` },
                "30": { title: `El Espejo Inesperado`, desc: `En una discusión intensa, alguien te dice: “Te estás pareciendo a lo que dices que quieres cambiar”. La frase te impacta. Sientes enojo… y algo más difícil de admitir. [DETONADOR KAIROS]: ¿La defensa inmediata protege tu identidad… o evita tu evolución? ¿Qué haces cuando el conflicto te muestra tu propia incoherencia? [Violencia presente: Disonancia moral profunda]`, objective: `Aplicar herramientas de contención y desactivación del conflicto familiar.` }
            }
        },
        INS: {
            name: "INSTITUCIÓN",
            icon: "shield",
            colorClass: "theme-INS",
            cards: {
                "01": { title: `“Así se ha hecho siempre”`, desc: `Durante una práctica observas un procedimiento que técnicamente cumple protocolo, pero humilla innecesariamente al ciudadano. Cuando preguntas, un instructor responde: “Aquí siempre se ha hecho así”. [DETONADOR KAIROS]: ¿La tradición legitima la práctica? ¿Cuándo la costumbre se convierte en violencia cultural? [Violencia presente: Cultural normalizada]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "02": { title: `La Risa del Grupo`, desc: `Un compañero empuja con fuerza innecesaria a un detenido simulado. Algunos ríen. Nadie corrige. Sientes incomodidad… pero también presión por encajar. [DETONADOR KAIROS]: ¿El silencio protege la cohesión… o refuerza la violencia? ¿Qué precio tiene pertenecer? [Violencia presente: Directa leve / cultural]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "03": { title: `Obediencia Rápida`, desc: `Recibes una orden que consideras desproporcionada en un ejercicio. El tiempo es limitado. Cuestionar puede interpretarse como insubordinación. [DETONADOR KAIROS]: ¿Obedecer exime responsabilidad moral? ¿Existe espacio para el criterio ético bajo presión jerárquica? [Violencia presente: Potencial directa]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "04": { title: `Informe Ajustado`, desc: `Un superior sugiere “ajustar” la redacción de un informe para evitar problemas administrativos. No implica mentir abiertamente… solo omitir ciertos detalles. [DETONADOR KAIROS]: ¿Omitir es diferente de distorsionar? ¿La lealtad institucional puede fracturar la verdad? [Violencia presente: Estructural]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "05": { title: `Competencia Tóxica`, desc: `En la academia se celebra al más duro, al que nunca muestra duda. Notas que expresar empatía reduce reconocimiento. Empiezas a ajustar tu comportamiento para ser aceptado. [DETONADOR KAIROS]: ¿Estás desarrollando carácter… o construyendo una máscara? ¿Qué cultura estás ayudando a consolidar? [Violencia presente: Cultural / identidad reactiva]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "06": { title: `Apodo Deshumanizante`, desc: `A un compañero se le asigna un apodo basado en un error pasado. El sobrenombre se vuelve permanente. Él dice que “no le afecta”. [DETONADOR KAIROS]: ¿La repetición transforma burla en identidad impuesta? ¿La normalización elimina el daño? [Violencia presente: Psicológica colectiva]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "07": { title: `Uso Estratégico de la Fuerza`, desc: `En una simulación, la opción de diálogo está disponible, pero utilizar fuerza genera reconocimiento inmediato del instructor. El tiempo corre. Debes decidir. [DETONADOR KAIROS]: ¿El reconocimiento influye en tu ética? ¿La eficacia inmediata sustituye a la paz sostenible? [Violencia presente: Directa instrumental]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "08": { title: `El Compañero Vulnerable`, desc: `Un cadete confiesa sentirse sobrepasado emocionalmente. Alguien comenta: “Si no aguanta aquí, no aguantará allá afuera”. El grupo asiente. [DETONADOR KAIROS]: ¿La fortaleza se mide por resistencia al dolor… o por capacidad de gestionarlo? ¿Qué tipo de cultura se está formando? [Violencia presente: Cultural / exclusión]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "09": { title: `Presión de Resultados`, desc: `Se exige cumplir metas de desempeño en simulaciones. Un compañero sugiere exagerar resultados para no afectar estadísticas internas. “Nadie sale perjudicado”, afirma. [DETONADOR KAIROS]: ¿La eficiencia justifica la distorsión? ¿Qué ocurre cuando la cifra importa más que la dignidad? [Violencia presente: Estructural]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "10": { title: `Círculo Incómodo`, desc: `En un ejercicio restaurativo se invita a reconocer errores institucionales. El ambiente se vuelve tenso. Algunos prefieren cambiar de tema. [DETONADOR KAIROS]: ¿Reconocer fallas debilita la institución… o la fortalece? ¿La transparencia es riesgo o evolución? [Violencia presente: Cultural defensiva]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "11": { title: `“No lo Viste”`, desc: `Durante una práctica, un instructor utiliza fuerza claramente desproporcionada en una simulación. Más tarde, en privado, te dicen: “Eso no pasó. ¿De acuerdo?” El tono no es agresivo. Es firme. [DETONADOR KAIROS]: ¿El silencio impuesto es obediencia… o complicidad? ¿Qué ocurre con tu integridad cuando niegas lo que viste? [Violencia presente: Directa encubierta / estructural]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "12": { title: `Ajuste Narrativo Colectivo`, desc: `Después de un error operativo en ejercicio, el grupo acuerda presentar una versión uniforme para evitar sanciones. “No es mentir, es protegernos”, argumentan. Tú sabes que hubo exceso. [DETONADOR KAIROS]: ¿La lealtad grupal sustituye a la verdad? ¿Cuándo proteger al equipo se convierte en dañar a la institución? [Violencia presente: Estructural normalizada]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "13": { title: `Uso Necesario… ¿o Conveniente?`, desc: `En una simulación con resistencia verbal intensa, decides usar fuerza rápidamente para “controlar la situación”. El resultado es eficaz. El instructor te felicita. En retrospectiva, sabes que había otra vía. [DETONADOR KAIROS]: ¿La rapidez justifica la fuerza? ¿La eficacia elimina la responsabilidad ética? [Violencia presente: Directa instrumental]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "14": { title: `El Consejo del Veterano`, desc: `Un instructor con años de servicio te dice: “En la calle vas a entender que los derechos humanos son teoría”. El comentario genera asentimientos. [DETONADOR KAIROS]: ¿La experiencia invalida los principios? ¿El realismo implica renunciar a la dignidad? [Violencia presente: Cultural / ideológica]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "15": { title: `El Compañero Denunciante`, desc: `Un cadete decide reportar una irregularidad. El ambiente cambia. Comienzan a excluirlo socialmente. Tú conversas con él, pero evitas hacerlo en público. [DETONADOR KAIROS]: ¿El aislamiento es una forma de castigo institucional? ¿Qué mensaje envía la exclusión a quien intenta actuar éticamente? [Violencia presente: Cultural / represalia simbólica]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "16": { title: `Métricas Sobre Personas`, desc: `Se celebra un ejercicio donde el “control total” fue logrado en tiempo récord. Nadie pregunta por el impacto emocional en los simulados. El dato es impecable. [DETONADOR KAIROS]: ¿La métrica mide paz… o solo dominio? ¿Qué variables están ausentes en el éxito institucional? [Violencia presente: Estructural invisible]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "17": { title: `El Chiste del Exceso`, desc: `Después de un ejercicio brusco, alguien bromea sobre “darle un correctivo real”. Las risas alivian tensión. Nadie cuestiona el fondo del comentario. [DETONADOR KAIROS]: ¿El humor puede normalizar el abuso? ¿La risa colectiva diluye la gravedad ética? [Violencia presente: Cultural / simbólica]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "18": { title: `El Dilema del Informe`, desc: `Redactas un informe crítico sobre una práctica. Antes de entregarlo, dudas. Sabes que señalar fallas puede cerrar oportunidades futuras. El archivo queda abierto en tu pantalla. [DETONADOR KAIROS]: ¿El miedo profesional justifica la autocensura? ¿Qué pierde la institución cuando callas? [Violencia presente: Estructural por omisión]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "19": { title: `Cinismo Emergente`, desc: `Tras varios episodios similares, escuchas tu propia voz diciendo: “Así funciona esto”. La frase te sorprende… pero también te tranquiliza. [DETONADOR KAIROS]: ¿El cinismo es adaptación… o renuncia ética? ¿Cuándo comienza la desensibilización moral? [Violencia presente: Cultural internalizada]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "20": { title: `La Orden Injusta`, desc: `En una simulación avanzada recibes una orden claramente contraria a protocolos de proporcionalidad. Cuestionar en público podría costarte evaluación negativa. La orden es inmediata. [DETONADOR KAIROS]: ¿La jerarquía suspende tu conciencia? Si el daño ocurre, ¿quién responde: quien ordena o quien ejecuta? [Violencia presente: Directa potencial / obediencia debida]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "21": { title: `La Evidencia Incómoda`, desc: `En una simulación avanzada observas que un superior altera un elemento clave para que el procedimiento parezca proporcional. No es un detalle menor. Es una modificación consciente. Te mira y dice: “Esto evita problemas innecesarios”. [DETONADOR KAIROS]: ¿Corregir la narrativa protege la institución… o la debilita desde dentro? ¿La estabilidad justifica la distorsión de la verdad? [Violencia presente: Estructural deliberada]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "22": { title: `“Es por tu Bien”`, desc: `Un instructor te sugiere que moderes tus cuestionamientos si quieres “llegar lejos”. No es amenaza directa. Es consejo estratégico. [DETONADOR KAIROS]: ¿El éxito profesional puede requerir renunciar a la conciencia crítica? ¿Hasta dónde negociarías tu voz para avanzar? [Violencia presente: Cultural coercitiva]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "23": { title: `Fuerza y Aplauso`, desc: `Durante un ejercicio complejo utilizas fuerza claramente excesiva. El control es inmediato. Recibes aplausos por “determinación”. Horas después, al repasar mentalmente, sabes que hubo alternativas. [DETONADOR KAIROS]: ¿El reconocimiento valida la acción? ¿Quién evalúa la proporcionalidad cuando el resultado es eficaz? [Violencia presente: Directa celebrada]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "24": { title: `El Denunciante Silenciado`, desc: `Un compañero reporta abuso estructural en prácticas. Se inicia una investigación interna mínima. Semanas después es reasignado a tareas marginales. El mensaje es silencioso pero claro. [DETONADOR KAIROS]: ¿La institución corrige desviaciones… o neutraliza incómodos? ¿Qué cultura se consolida cuando denunciar implica aislamiento? [Violencia presente: Estructural / represalia]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "25": { title: `Manipulación de Indicadores`, desc: `Se detecta que las estadísticas institucionales muestran mejoras que no corresponden a la realidad formativa. Alguien propone ajustar el registro para “no afectar financiamiento”. El argumento es pragmático. [DETONADOR KAIROS]: ¿La sostenibilidad institucional justifica alterar datos? ¿Qué sucede cuando el indicador reemplaza la verdad? [Violencia presente: Estructural sistémica]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "26": { title: `El Uso Selectivo de Derechos`, desc: `En un ejercicio complejo, se sugiere aplicar protocolos de derechos humanos solo cuando haya supervisión externa. “En la calle real es diferente”, comentan. [DETONADOR KAIROS]: ¿Los derechos dependen del observador? ¿La dignidad es condicional o inherente? [Violencia presente: Cultural instrumental]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "27": { title: `La Orden de Escarmiento`, desc: `En una simulación avanzada se recibe instrucción de “dar ejemplo” a un detenido conflictivo para disuadir a otros. La orden no habla de exceso, pero su intención es intimidatoria. [DETONADOR KAIROS]: ¿La disuasión puede transformarse en castigo ejemplar? ¿Dónde termina la autoridad legítima y comienza la violencia simbólica? [Violencia presente: Directa potencial / cultural]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "28": { title: `Ruptura Vocacional`, desc: `Después de varios episodios, te descubres pensando: “Tal vez la paz no es compatible con este sistema”. La frase te duele. Pero también parece realista. [DETONADOR KAIROS]: ¿El sistema define tu identidad… o tú puedes influir en él? ¿El desencanto es lucidez… o renuncia prematura? [Violencia presente: Cultural internalizada]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "29": { title: `Amenaza Implícita de Carrera`, desc: `En evaluación final, se te sugiere que tus “posturas humanistas” podrían afectar asignaciones futuras. No hay documento. Solo insinuación. [DETONADOR KAIROS]: ¿El miedo profesional condiciona tu ética? ¿Qué precio tiene la coherencia? [Violencia presente: Coerción estructural]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` },
                "30": { title: `El Momento de Decisión`, desc: `Te encuentras ante un escenario donde debes elegir entre: proteger a un superior que ha cometido abuso o iniciar un proceso que puede fracturar relaciones y afectar tu trayectoria. No hay opción neutra. Ambas decisiones tienen costo. [DETONADOR KAIROS]: ¿La paz es ausencia de conflicto… o capacidad de asumirlo con dignidad? ¿Qué tipo de policía estás dispuesto a ser cuando nadie puede obligarte? [Violencia presente: Sistémica / moral profunda]`, objective: `Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad.` }
            }
        },
        TER: {
            name: "TERRITORIO",
            icon: "map",
            colorClass: "theme-TER",
            cards: {
                "01": { title: `Pelea de Tránsito Ordinaria`, desc: `Dos conductores discuten por un choque menor. Se gritan, pero no hay agresión física. Llegas al lugar. Uno de ellos lanza un insulto racista al otro. La tensión sube. [DETONADOR KAIROS]: ¿El insulto verbal requiere contención física inmediata? ¿Cómo evitas escalar la situación mientras proteges la dignidad del agredido? [Violencia presente: Cultural / Verbal directa]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "02": { title: `El Vendedor Irregular`, desc: `Un comerciante ambulante bloquea la acera. La normativa exige retirarlo. Él suplica, dice que es su único sustento. Una multitud se forma y te grita que lo dejes en paz. [DETONADOR KAIROS]: ¿La ley debe aplicarse a costa de la paz social inmediata? ¿Puedes asegurar el territorio sin destruir la economía de supervivencia? [Violencia presente: Estructural]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "03": { title: `Crisis de Salud Mental en Vía Pública`, desc: `Un hombre en evidente brote psicótico grita incoherencias y golpea basureros. No está armado, pero asusta a los transeúntes. Alguien te exige: “¡Sáquenlo de aquí!”. [DETONADOR KAIROS]: ¿La enfermedad mental es un problema de seguridad o de salud pública? ¿Cómo gestionas el miedo de la comunidad sin criminalizar la crisis? [Violencia presente: Cultural (estigmatización)]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "04": { title: `El Grito Ciego`, desc: `Acudes a un reporte de alteración al orden. Un adolescente está pintando un muro con consignas políticas. Al verte, intenta huir y cae, raspándose. Te acusa a gritos de haberlo golpeado. [DETONADOR KAIROS]: ¿Reaccionas a su mentira con ira o con deconstrucción de su miedo? ¿Qué dice su grafiti sobre las necesidades del territorio? [Violencia presente: Directa simbólica]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "05": { title: `El Vecino “Vigilante”`, desc: `Un vecino organiza “patrullajes” civiles con bates de béisbol, cansado de los robos. Te interceptan y te dicen que ellos harán el trabajo que la policía no hace. [DETONADOR KAIROS]: ¿La autodefensa barrial construye paz o monopoliza la violencia? ¿Cómo recuperas la autoridad del Estado restaurando la confianza, no imponiéndola? [Violencia presente: Directa potencial / Cultural]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "06": { title: `Discriminación en el Espacio Público`, desc: `El gerente de una plaza comercial lujosa te pide retirar a un grupo de jóvenes indígenas que solo están sentados conversando, argumentando que “afectan la imagen del lugar”. [DETONADOR KAIROS]: ¿Eres el brazo armado de la exclusión social o el garante del derecho al territorio? ¿Cómo confrontas la aporofobia (rechazo al pobre) sin generar un zafarrancho? [Violencia presente: Estructural / Exclusión]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "07": { title: `Conflicto Escolar Llevado a la Calle`, desc: `Dos grupos de preparatorianos están a punto de enfrentarse a golpes en un parque. Hay provocaciones verbales intensas y algunos llevan navajas ocultas. [DETONADOR KAIROS]: ¿Llegas a someterlos o a fracturar la tensión con tácticas de desvío de atención? ¿Aislar o reprimir? [Violencia presente: Directa inminente]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "08": { title: `La Autoridad Desafiada Físicamente`, desc: `Mientras pones una infracción legítima, el conductor, visiblemente corpulento y agresivo, invade tu espacio personal, te escupe a los pies y te reta a golpes. [DETONADOR KAIROS]: [Momento Crítico - Cénit de Contención] ¿Tu ego puede absorber la ofensa para mantener el control táctico y evitar una pelea innecesaria que manche la intervención? [Violencia presente: Directa reactiva]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "09": { title: `Manifestación Silenciosa`, desc: `Un grupo protesta bloqueando pacíficamente una avenida principal. Los conductores están furiosos, tocando el claxon y amenazando con atropellarlos. Tú estás en el medio. [DETONADOR KAIROS]: ¿Cómo medias entre el derecho a la protesta y el derecho al libre tránsito en el punto máximo de tensión? ¿A quién de-escalas primero? [Violencia presente: Estructural vs Directa]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "10": { title: `Violencia de Género en Espacio Público`, desc: `Ves a una pareja discutiendo intensamente en la calle. Él la jalonea del brazo; ella intenta soltarse llorando, pero cuando te acercas, ella dice: “No pasa nada, es mi esposo, no se meta”. [DETONADOR KAIROS]: ¿Cómo intervienes respetando su agencia sin dejarla vulnerable a una violencia mayor inmediata? ¿Qué herramientas de entrevista separatoria usas? [Violencia presente: Directa patriarcal]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "11": { title: `Pánico Colectivo`, desc: `Falsa alarma de disparos en un mercado abarrotado. La gente corre despavorida, aplastando puestos y cayendo al suelo. El caos reina. [DETONADOR KAIROS]: ¿Cómo usas tu presencia física, comandos verbales e intervención espacial para frenar la estampida antes de que haya muertos por aplastamiento? [Violencia presente: Cultural (psicosis colectiva)]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "12": { title: `Extorsión Visible`, desc: `Observas a un sujeto cobrando "derecho de piso" de forma encubierta pero obvia a un tendero. Si intervienes de inmediato sin plan, pones en riesgo de represalia a la víctima; si te vas, consolidas la impunidad en el territorio. [DETONADOR KAIROS]: ¿Cómo actúas con inteligencia operativa y paz táctica para romper la cadena sin re-victimizar? [Violencia presente: Directa coercitiva / Estructural criminal]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "13": { title: `Desalojo Habitacional`, desc: `Tienes la orden formal y legal de asistir a un actuario en el desalojo de una familia por impago. Hay ancianos y niños en la casa. Los vecinos intentan impedirlo formando una barrera humana. [DETONADOR KAIROS]: ¿Cómo ejecutas el mandato legal aplicando principios humanitarios de extrema contención, manejando la ira justa de los vecinos sin convertirte en su enemigo a muerte? [Violencia presente: Estructural vs Reactiva]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "14": { title: `El Perro Amenazante`, desc: `En una intervención por ruido excesivo, el dueño, en estado de ebriedad, azuza a su perro de raza fuerte para que te ataque. El animal está estresado y ladra agresivamente a un metro de ti. [DETONADOR KAIROS]: ¿Matar al animal es la única solución de salvaguarda? ¿Cómo neutralizas al dueño sin desencadenar el instinto del perro? [Violencia presente: Directa instrumentalizada]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "15": { title: `Rechazo Activo Comunitario`, desc: `Entras a un barrio catalogado como "zona roja". Apenas bajas de la unidad, empiezan a llover piedras y botellas desde azoteas invisibles. No hay un objetivo claro al que arrestar. [DETONADOR KAIROS]: ¿Una retirada táctica es cobardía o es paz aplicada para no escalar la agresión en un terreno perdido? ¿Cómo replanteas el abordaje a ese territorio? [Violencia presente: Directa territorial]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "16": { title: `Detención en Falso`, desc: `Tus compañeros te piden apoyo en una detención. Al llegar, ves que tienen sometido a un joven que llora y grita que es un estudiante que solo iba pasando. Notas que los elementos están alterados y la fuerza es excesiva. [DETONADOR KAIROS]: ¿Proteges la legalidad y la integridad del ciudadano confrontando a tus binomios en pleno asfalto, o permites el abuso por falso "espíritu de cuerpo"? [Violencia presente: Directa institucional]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "17": { title: `Provocación Tecnológica`, desc: `Llegas a un incidente menor e inmediatamente tres personas te rodean cruzando la línea de seguridad, grabándote a centímetros de tu cara mientras te insultan para generar contenido viral ("baiting"). [DETONADOR KAIROS]: ¿Qué sucede con tu neuro-regulación cuando el lente de la cámara reemplaza al arma? ¿Cómo dominas la narrativa visual mediante el estoicismo y el protocolo estricto? [Violencia presente: Simbólica tecnológica]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "18": { title: `El Menor Infractor`, desc: `Atrapas en flagrancia a un niño de 12 años robando autopartes. Él está aterrado, pero un grupo de vecinos quiere lincharlo "para escarmentarlo". [DETONADOR KAIROS]: ¿Cómo te interpones físicamente entre la ira popular y un cuerpo frágil, asumiendo tú el costo de la ira ciudadana para proteger la vida del niño que ha delinquido? [Violencia presente: Directa (linchamiento) y Estructural (menor vulnerado)]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "19": { title: `Colapso Psicológico Colectivo (Desastre Real o Simulado)`, desc: `Tras un evento catastrófico repentino (explosión / accidente múltiple), los servicios de emergencia no llegan. Solo estás tú. Hay heridos exigiendo ayuda, familiares gritando y caos vial bloqueando el acceso. [DETONADOR KAIROS]: ¿Cómo organizas a una población en pánico para que se conviertan de un factor de riesgo a agentes de apoyo? [Foco: Liderazgo de Paz en crisis extrema] [Violencia presente: Estructural por colapso de servicios]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "20": { title: `Uso Letal Inminente (Escenario Final)`, desc: `Acudes a un asalto en curso. El sospechoso tiene un arma blanca (o de fuego, simulación) apuntando a un rehén civil. El sospechoso está visiblemente asustado y errático. Tienes línea de tiro o aproximación táctica. Te separan 5 metros. [DETONADOR KAIROS]: [El Cénit de la Construcción de Paz en la Línea de Fuego]. ¿En qué micromomento tus palabras, tu respiración y tu lectura del lenguaje corporal pueden hacer que suelte el arma antes de que tú jales el gatillo? ¿Si fallas y tienes que neutralizar, cómo integras el daño letal necesario pero trágico dentro de tu propio pacto de sanidad interior después del evento? [Violencia presente: Violencia Directa Máxima Letal Inminente vs Acción Neutralizadora Justificada Táctica Legal].`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "21": { title: `Skaters en la Plaza`, desc: `Un grupo de jóvenes patinan en un monumento. Un oficial veterano llega y les grita insultos, amenazando con confiscar las patinetas. Los jóvenes responden con señas obscenas y burlas hacia la policía. [DETONADOR KAIROS]: ¿Cómo desescalas el conflicto provocado por tu propio compañero sin desautorizarlo frente a los jóvenes? ¿Puedes ver la falta de espacios recreativos como la raíz del problema (condición estructural)? [Foco Sociocognitivo: Mediación entre autoridad punitiva (compañero) y resistencia juvenil]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "22": { title: `Anciano Desorientado`, desc: `Encuentras a un señor mayor caminando peligrosamente entre los autos. Al intentar ayudarlo y tomarlo del brazo, él se pone sumamente agresivo, te golpea e insulta; tiene miedo y demencia senil, no entiende quién eres. [DETONADOR KAIROS]: ¿Tu cuerpo responde al "ataque" o tu mente comprende la enfermedad? ¿Cómo aplicas el uso de la fuerza mínima indispensable solo para protegerlo, manteniendo la compasión? [Foco Sociocognitivo: Contención física no punitiva y empatía ante deterioro cognitivo]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "23": { title: `Provocación Digital`, desc: `Estás parado en tu punto de vigilancia y un joven ("caza-policías") se te acerca mucho grabándote con el celular y diciendo en voz alta: “Mírenlo, la policía inservible, no hace nada, solo traga donas y gasta nuestros impuestos”. [DETONADOR KAIROS]: ¿La cámara y la humillación pública logran romper tu paz neutra? ¿Tu silencio es estratégico o evasión por cobardía? ¿Cómo desarmar a quien busca tu reacción violenta para monetizarla? [Foco Sociocognitivo: Inmunidad a la provocación tóxica en la era digital]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "24": { title: `Ruido en Domicilio (Tragedia)`, desc: `Acudes a reportar ruido excesivo repetitivo en un domicilio. Al llegar, la dueña abre llorando; es el aniversario luctuoso de su hijo asesinado y están rezando/cantando para sobrellevar el dolor. Los vecinos afuera, furiosos, exigen que la arrestes. [DETONADOR KAIROS]: ¿Aplicas el reglamento a rajatabla o ejerces un discernimiento ético profundo? ¿Cómo abordas a los vecinos para generar empatía hacia el duelo, en lugar de represión hacia el ruido? [Foco Sociocognitivo: Mediación comunitaria del duelo doloroso]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "25": { title: `Fin de Servicio`, desc: `Te faltan 5 minutos para terminar. Estás exhausto y quieres irte a casa. Ves a una mujer cargando muchas bolsas pesadas y a un bebé llorando bajo un sol ardiente; parece que se va a desmayar, pero nadie la ayuda. [DETONADOR KAIROS]: ¿El servicio termina cuando lo dice el reloj o cuando lo exige la humanidad? ¿Venzo la inercia institucional de la indiferencia por fatiga o paso de largo argumentando "ya es mi hora libre"? [Foco Sociocognitivo: Superación de la fatiga institucional para encarnar la hospitalidad]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "26": { title: `(ACTIVO) Desalojo`, desc: `Te ordenan acompañar el desalojo judicial de una familia vulnerable. Los niños lloran aterrados. El abogado que ejecuta la orden te presiona: “Sáquelos rápido, oficial, no estamos para sentimentalismos, cumpla con la fuerza pública”. [DETONADOR KAIROS]: ¿Cómo ejecutas una orden legal que produce violencia estructural extrema? ¿Dónde colocas tu empatía mientras cumples tu deber? ¿Te mimetizas con el desprecio del abogado o proteges la dignidad mínima de la familia? [Foco Sociocognitivo: Gestión del trauma institucional durante procedimientos legales duros]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "27": { title: `(ACTIVO) Intento de Cohecho`, desc: `Detienes a un conductor por una falta grave evidente. El conductor te ofrece un billete de alta denominación con total cinismo y una sonrisa: “Tómalo, tienes cara de que a tu familia le hace falta para cenar bien, arréglalo rey”. [DETONADOR KAIROS]: ¿Te domina la indignación por el insulto subyacente a la oferta o la seducción de la recompensa fácil? ¿Cómo procesas la detención sin adoptar una postura de falsa superioridad moral ni caer en la provocación? [Foco Sociocognitivo: Resistencia a la corrupción envuelta en validación clasista]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "28": { title: `(ACTIVO) Pánico en el Metro`, desc: `Una falla en el servicio de transporte público causa humo en un vagón. La multitud entra en pánico extremo. Todos se empujan tratando de salir. Ves a una persona tirada en el piso siendo pisoteada por el terror colectivo. [DETONADOR KAIROS]: ¿Te sumas al pánico o te conviertes en el ancla de calma del grupo? ¿Cómo utilizas la autoridad de tu voz y presencia para romper el ciclo de violencia ciega generado por el miedo irracional? [Foco Sociocognitivo: Liderazgo en crisis de histeria colectiva perniciosa]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "29": { title: `(ACTIVO) Maltrato de Compañero`, desc: `Durante una persecución difícil, tu compañero (binomio) finalmente detiene al sospechoso, pero este le escupe en la cara. Tu compañero estalla en ira, lo insulta brutalmente y comienza a golpearlo estando ya esposado. Curiosos empiezan a grabar. [DETONADOR KAIROS]: ¿Te quedas paralizado ante la violación flagrante de derechos, encubres a tu compañero por lealtad mal entendida ("código azul"), o intervienes activamente para detener el exceso de fuerza inmediatamente? [Foco Sociocognitivo: Intervención de alto riesgo frente al abuso de colegas]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "30": { title: `(ACTIVO) Discapacidad Invisible`, desc: `Marcapasos de rutina a un hombre. Le ordenas detenerse múltiples veces y él sigue caminando rápido, ignorándote. Al alcanzarlo, le gritas enfurecido y lo inmovilizas. Cuando se da vuelta, te das cuenta de que es una persona sorda. Él está aterrorizado. [DETONADOR KAIROS]: ¿El orgullo te impide reconocer que cometiste un exceso basado en una suposición precipitada (violencia indirecta reactiva)? ¿Cómo reparas el daño psicológico que acabas de infligir a una persona por un problema de comunicación de tu parte? [Foco Sociocognitivo: Reparación instantánea tras error operativo por suposición]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "31": { title: `Hostigamiento Digital`, desc: `Alguien te sigue grabándote mientras intentas comer en tu hora libre. Narra tu comida en voz alta buscando que reacciones mal para subir el video a redes y generar odio contra la institución. Trata de humillarte a nivel personal e institucional constantemente. [DETONADOR KAIROS]: ¿Cómo procesas la violencia digital en vivo? ¿Eliges ignorar, engancharte en el juego o construir una barrera de hospitalidad neutral imposible de romper para la cámara? [Foco Sociocognitivo: Gestión emocional ante cyber-provocación física continua]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "32": { title: `Indigencia Fallecida`, desc: `Atiendes el reporte de fallecimiento en vía pública; es un conocido hombre en situación de calle de la zona. Mientras esperas al Semefo, tus propios compañeros bromean despectivamente sobre que "es basura que se limpió sola". Hay vecinos mirando el cuerpo de lejos. [DETONADOR KAIROS]: ¿La familiaridad con la muerte banaliza la dignidad post-mortem? ¿Eres capaz de dignificar la muerte del más pobre mientras soportas o corriges indirectamente la burla deshumanizante de quienes portan el mismo uniforme que tú? [Foco Sociocognitivo: Dignificación del marginado frente al cinismo operativo colectivo]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "33": { title: `Persecución en Mercado`, desc: `Persigues a un presunto carterista que acaba de robar dentro de un mercado rodante muy estrecho y atestado de clientes (niños, ancianos). Él va tirando puestos para estorbarte. Sientes la urgencia impulsiva y la adrenalina pidiéndote disparar tu arma al aire para intimidarlo o lograr que se detenga. [DETONADOR KAIROS]: ¿Dominas el instinto depredador de la caza frente al cálculo objetivo y razonado del daño colateral masivo que puedes ocasionar con una bala perdida o el pánico en estampida de la multitud entera alrededor? [Foco Sociocognitivo: Dominio absoluto de impulsividad táctica en entornos de alta densidad social]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "34": { title: `Síndrome de Burnout (Desgaste)`, desc: `Durante un patrullaje rutinario notas con inquietud que, al hablar con todo tipo de ciudadanos, ya no usas el "usted", eres cortante, seco y a menudo despectivo sin razón evidente. Te has sorprendido viéndolos subconscientemente a casi todos como sospechosos o enemigos molestos que interrumpen tu paz. [DETONADOR KAIROS]: ¿Estás dispuesto a aceptar con profunda lealtad personal que la estructura violenta del entorno ha empezado a moldear tu centro emocional e identidad negativamente, antes de que el daño sea permanente o provoque un incidente trágico? [Foco Sociocognitivo: Autodiagnóstico precoz vital de cinismo y fatiga de compasión profunda]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "35": { title: `Brote Psicótico`, desc: `Un hombre en medio de una avenida principal sufre un fuerte episodio (brote psicótico por uso prolongado de cristal/metanfetaminas). Agita un pedazo de tubo y grita incoherencias violentas sobre persecución. La multitud aglomerada te pide a gritos histéricos que le dispares "porque es un loco peligrosísimo y va a matar a alguien". [DETONADOR KAIROS]: ¿Cedes ante el clamor irrazonable y punitivo inmediato de la masa asustada o mantienes firmemente el liderazgo empático suficiente para visibilizar lo de fondo como una profunda crisis clínica/médica, y logras generar la contención proporcional adecuada sin letalidad? [Foco Sociocognitivo: Discriminación aguda entre la hostilidad criminal planificada y la patología de la salud mental]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "36": { title: `Comercio del Barrio`, desc: `Recibes una instrucción estricta de retirar agresivamente a los vendedores ambulantes irregulares del centro, incautarles un par de cajas frente a las quejas por invasión continua de la zona noble por presión comercial y de vecinos ricos... pero reconoces súbitamente que uno de los vendedores más obstinados es el padre anciano y honrado del mejor amigo fiel de tu infancia humilde. [DETONADOR KAIROS]: ¿Dejas fluir ciegamente la violencia institucional estructural pura escondido "cómodamente" en tu función o implementas paralelamente una estrategia inteligente de mediación para minimizar el inmenso daño social/personal, preservando impecablemente la justicia, tu vocación genuina y tu doloroso deber real? [Foco Sociocognitivo: Balance ético extremo y sufrimiento moral al ejecutar mandatos conflictivos y personalísimos]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "37": { title: `Mando Corrupto Evidente`, desc: `Tu comandante superior jerárquico inmediato e implacable te ordena subrepticiamente “sembrar” evidencia ilegal (drogas/armas) dentro del automóvil privado de un conocido activista social al que acaban de detener bajo una excusa falsa menor, justificándolo perversamente como “darle una simple y buena lección porque siempre anda estorbando nuestras operaciones de alto impacto”. [DETONADOR KAIROS]: ¿Aceptas pasivamente la corrupción flagrante interiorizada de tu inmediato superior (violencia directa institucional profunda disfrazada de lealtad), o sostienes tu dignidad íntegra y buscas meticulosamente cómo evadir inteligentemente el acto delictivo, asumiendo los gigantescos riesgos represivos en tu carrera a corto plazo dentro de toda la estructura de poder imperante que protege férreamente a ese mando superior? [Foco Sociocognitivo: Resistencia ética suprema inquebrantable y gestión astuta a los mecanismos institucionales punitivos paralelos]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "38": { title: `Pelea y Clase Social`, desc: `Dos personas jóvenes están peleándose salvajemente a plena luz del día frente a una plaza cara comercial de abolengo; uno es un "junior" de alta sociedad ostentoso; el innegable oponente contrario es un "limpiaparabrisas" sucio local. Al intervenir, tanto un arrogante guardia corporativo privado como el chico rico te insisten fuertemente con displicencia a ti (presionándote de modo hostil como figura operativa menor en poder) acusando a gritos airados únicamente "al malviviente muerto de hambre drogado ese". [DETONADOR KAIROS]: ¿Caerás automáticamente arrastrado por todo el abrumador prejuicio clasista implícito impuesto ambiental y procederás coercitivamente por completo solo sobre el vulnerable, o serás el inquebrantable ancla de "Ceguedad Correcta" ante el incalculable, exigiendo responsabilidades neutras estrictas y equilibradas totalmente al instante frente a ambas partes y los testigos sin importar su estrato ni sus exigencias sesgadas? [Foco Sociocognitivo: Filtracion inmediata absoluta del prejuicio e Intervención completamente equitativa implacable ante presión fuerte en tiempo real]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "39": { title: `Disputa por un Árbol (Absurdo Escalado)`, desc: `Acudes a un ridículo barrio tranquilo ante el prolongado pleito absurdo constante entre dos vecinas respetables adultas... Han estado en eterno litigio oral menor durante muchos años prolongados enteros por culpa solo presuntamente “de un gigantesco árbol seco estorboso y que suelta hojas permanentemente”. Justo hoy, el encono ha llegado al colmo y pasaron directamente al odio puro irracional total, hasta esgrimirse mutuamente grandes machetes pesados para hacerse daño mutilante definitivo letal grave frente a los curiosos del bloque. [DETONADOR KAIROS]: ¿El menosprecio y falta de tolerancia original y persistente del largo origen de su banal enojo (raíz mínima y cómica ridícula inicial del gran problema), te va a distraer del gigantesco conflicto potencial real en curso (sangre posible al segundo presente)? ¿Vas y le gritas punitivamente sin respeto y mediación a ambas, o comprendes inmediatamente con calma e inteligencia veloz la enorme acumulación del desgaste interno mutuo (Paz Negativa) a lo largo de tanto resentimiento guardado con un control inteligente veloz en un escenario volátil que puede derramar sangre seria antes del parpadeo? [Foco Sociocognitivo: Percepción total real profunda: Transformacion aguda en la identificación veloz inteligente e instantánea de la acumulación de factores a un acto concreto letal por escalada súbita inesperada y absurdo, y desescalamiento directo de paz neutra.]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "40": { title: `El Video Viral`, desc: `Circula video donde se observa a un policía del sector utilizando fuerza excesiva días atrás. La comunidad está molesta. El oficial involucrado es cercano a tu equipo. La instrucción inicial es cerrar filas. [DETONADOR KAIROS]: ¿La defensa corporativa fortalece legitimidad o la erosiona? ¿La justicia interna es amenaza o garantía institucional? [Violencia presente: Directa / cultural corporativa]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "41": { title: `Disparo en Incertidumbre`, desc: `En intervención con amenaza percibida, realizas disparo preventivo. El objeto resultó no ser arma real. La persona sobrevive, pero queda gravemente herida. La comunidad exige explicación inmediata. [DETONADOR KAIROS]: ¿Tu narrativa se centra en justificar tu miedo o en asumir el impacto? ¿Cómo sostienes humanidad cuando la decisión fue irreversible? [Violencia presente: Letal no intencional]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "42": { title: `Menor Armado`, desc: `Un adolescente sostiene arma real durante intento de robo. Te apunta, pero su mano tiembla. Hay posibilidad de disparo. Tienes fracción de segundo. [DETONADOR KAIROS]: ¿Ves una amenaza o un menor en crisis? ¿Cómo influye tu lectura emocional en tu decisión táctica? [Violencia presente: Letal potencial]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "43": { title: `Muerte en Custodia`, desc: `Una persona detenida sufre paro respiratorio bajo custodia. La intervención fue inicialmente legítima. La escena ahora es crítica. Compañeros sugieren describirlo como “condición médica previa”. [DETONADOR KAIROS]: ¿La precisión narrativa es defensa o riesgo? ¿Qué significa verdad cuando la confianza pública está en juego? [Violencia presente: Directa con consecuencia fatal]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "44": { title: `Comunidad Indignada`, desc: `Tras evento polémico, vecinos organizan reunión pública para exigir explicaciones. Tu mando envía representantes, pero tú estuviste en el hecho. Podrías hablar… o mantener silencio estratégico. [DETONADOR KAIROS]: ¿La rendición de cuentas debilita o fortalece legitimidad? ¿El liderazgo ético es técnico o humano? [Violencia presente: Cultural / confianza social]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "45": { title: `Compañero en Crisis Moral`, desc: `Tras evento crítico, un compañero confiesa que no puede dormir y teme haber actuado mal. Dice que si habla, podría perder su carrera. Te pide consejo. [DETONADOR KAIROS]: ¿Lo proteges emocionalmente o lo orientas hacia responsabilidad ética? ¿Qué significa lealtad cuando hay daño real? [Violencia presente: Moral / interiorizada]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "46": { title: `Uso de Fuerza Grabado Parcialmente`, desc: `Un fragmento de intervención se viraliza mostrando solo el momento de fuerza, sin el contexto previo. La narrativa pública es condenatoria. Internamente sabes que el contexto cambia la percepción. [DETONADOR KAIROS]: ¿Tu respuesta busca desacreditar al público o ampliar comprensión? ¿Cómo gestionas verdad en tiempos de percepción fragmentada? [Violencia presente: Simbólica / reputacional]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "47": { title: `Víctima que Perdona`, desc: `En caso de agresión leve, la víctima expresa que no desea castigo, sino disculpa directa y reparación simbólica. Legalmente el proceso puede continuar. El marco restaurativo es posible, pero no habitual. [DETONADOR KAIROS]: ¿La justicia es únicamente sanción? ¿Cómo equilibras legalidad y reparación? [Violencia presente: Relacional / oportunidad restaurativa]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "48": { title: `Protesta Escala`, desc: `Manifestación inicialmente pacífica comienza a tensarse por provocadores aislados. El mando ordena dispersión general. Observas que la mayoría no participa en actos violentos. [DETONADOR KAIROS]: ¿La acción colectiva se justifica por actos individuales? ¿Cómo aplicas proporcionalidad en contexto masivo? [Violencia presente: Colectiva / estructural]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "49": { title: `Reconocimiento Público`, desc: `Tras intervención exitosa con mínimo uso de fuerza y diálogo efectivo, la comunidad reconoce tu actuación. Compañeros comentan que fue “demasiado blanda”. Sientes orgullo… y presión grupal. [DETONADOR KAIROS]: ¿El reconocimiento externo redefine tu identidad interna? ¿La firmeza siempre debe verse ruda para ser respetada? [Violencia presente: Cultural (masculinidad institucional)]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` },
                "50": { title: `El Espejo del Territorio`, desc: `Años después, un joven se acerca y dice: “Yo era el niño que lo vio detener a mi padre aquel día. Decidí estudiar derecho porque usted lo trató con respeto”. No recuerda el procedimiento exacto. Recuerda el trato. [DETONADOR KAIROS]: ¿Qué huella deja tu conducta cuando nadie evalúa técnicamente? ¿Tu legado será control o confianza? [Violencia presente: Memoria social / legado ético]`, objective: `Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva.` }
            }
        },
        KAI: {
            name: "KAIROS",
            icon: "star",
            colorClass: "theme-KAI",
            cards: {
                "01": { title: `Pérdida de Sentido`, desc: `Has pasado semanas en entrenamientos punitivos y te preguntas para qué entraste a la academia. Sientes que la institución solo busca fabricar máquinas de choque. [DETONADOR KAIROS]: ¿Quién eres cuando te quitan el uniforme? ¿Cuál fue el valor originario que te trajo aquí? [Violencia presente: Estructural (alienación)]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "02": { title: `La Duda del Mando`, desc: `Un instructor al que admiras comete un acto de crueldad evidente frente a ti. Tu brújula moral se desestabiliza. [DETONADOR KAIROS]: ¿Tu ética depende del líder o reside en ti? ¿Puedes honrar la enseñanza rechazando el acto? [Violencia presente: Cultural (decepción de figura de autoridad)]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "03": { title: `Sobrecarga Visual`, desc: `Cierras los ojos y solo ves las imágenes de los videos de accidentes o escenas del crimen que te mostraron en clase. No puedes dormir. [DETONADOR KAIROS]: ¿Cómo limpias el "disco duro" de tu mente? ¿El trauma vicario está colonizando tu imaginación? [Violencia presente: Psicológica (trauma secundario)]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "04": { title: `El Peso de la Placa Futura`, desc: `Te pruebas el uniforme de graduación por primera vez. Frente al espejo, en lugar de orgullo, sientes un terror paralizante ante la responsabilidad y el riesgo de muerte. [DETONADOR KAIROS]: ¿El miedo te informa o te controla? ¿Cómo abrazas la finitud de tu propia vida como acto de amor a la ciudad? [Violencia presente: Interna (miedo a la mortalidad)]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "05": { title: `Resentimiento Social`, desc: `Sales con tu familia y escuchas cómo la gente en la calle habla con asco de "los cerdos policías". Sientes que los odias a todos por no entender tu sacrificio. [DETONADOR KAIROS]: ¿Vas a proteger a una sociedad que te desprecia? ¿Cómo sostienes la Paz Neutra hacia quien te niega humanidad? [Violencia presente: Cultural (polarización)]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "06": { title: `Sed de Venganza Simulada`, desc: `En un ejercicio, el "agresor" te humilla verbalmente tocando fibras personales. Sientes un impulso real de hacerle daño físico cruzando la línea del simulacro. [DETONADOR KAIROS]: ¿Esa ira es por él o es tuya, acumulada? ¿Dónde nace tu monstruo interior? [Violencia presente: Directa reactiva interna]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "07": { title: `Culpa del Superviviente`, desc: `Te enteras de que un compañero fue dado de baja (o herido) por algo en lo que tú también participaste y saliste ileso. [DETONADOR KAIROS]: ¿Cómo gestionas el alivio mezclado con la culpa? ¿El azar justifica tu permanencia? [Violencia presente: Psicológica]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "08": { title: `El Ciudadano del Espejo`, desc: `Debes arrestar a un joven que tiene la misma edad, rostro y estrato social que tu hermano menor. [DETONADOR KAIROS]: ¿Puedes aplicar la ley reconociendo la humanidad compartida? ¿Ves a tu familia en el infractor? [Violencia presente: Simbólica (fractura de la otredad)]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "09": { title: `El Pacto de Sangre`, desc: `Te das cuenta de que al ponerte el uniforme estás firmando un cheque en blanco a la ciudad, con el valor de tu vida. [DETONADOR KAIROS]: ¿Estás realmente dispuesto a morir por extraños? Si la respuesta es no, ¿qué haces aquí? [Violencia presente: Estructural (exigencia máxima)]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "10": { title: `El Grito del Silencio`, desc: `Estás solo en tu cuarto. El silencio es absoluto, pero dentro de tu cabeza hay un ruido ensordecedor de órdenes, gritos y sirenas. Estás entrando en colapso. [DETONADOR KAIROS]: ¿Cómo habitas el silencio? ¿Puedes crear un santuario interno donde no entre la guerra de afuera? [Violencia presente: Interna (ruido mental tóxico)]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "11": { title: `Fragmentación del Alma`, desc: `Sientes que te has dividido en dos: el policía duro e insensible, y la persona civil que fuiste. No logras juntarlos. [DETONADOR KAIROS]: ¿La disociación es tu escudo? ¿Cómo integras tu sombra profesional con tu luz humana? [Violencia presente: Psicológica (fragmentación identitaria)]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "12": { title: `Exigencia de Perfección`, desc: `Fallaste un tiro en la práctica y te castigas mentalmente durante semanas, llamándote inútil. [DETONADOR KAIROS]: ¿Eres tu propio verdugo institucional? ¿Puedes exigirte excelencia desde la autocompasión, no desde el odio a ti mismo? [Violencia presente: Directa (autoagresión verbal)]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "13": { title: `El Duelo Adelantado`, desc: `Haces las paces con la idea de que un día no regresarás a casa. Escribes mentalmente tu carta de despedida a tu familia. [DETONADOR KAIROS]: ¿Este duelo adelantado te libera para actuar sin miedo, o te llena de una tristeza que te hace temerario? [Violencia presente: Cultural (normalización de la muerte)]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "14": { title: `Tentación del Lado Oscuro`, desc: `Observas la facilidad táctica y la impunidad material del crimen, y una parte de ti susurra que sería más fácil estar de ese lado. [DETONADOR KAIROS]: ¿Por qué eliges lo arduo en vez de lo fácil? Nombra el valor exacto que te mantiene en la línea. [Violencia presente: Interna (duda ética profunda)]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "15": { title: `El Rostro de Dios (o de lo Sagrado)`, desc: `En medio de un operativo asfixiante, paras un segundo. Ves salir el sol sobre la ciudad de Celaya. Sientes una profunda, incomprensible paz. [DETONADOR KAIROS]: ¿Puedes experimentar belleza estética en medio de la podredumbre táctica? ¿Esa belleza te da fuerza para continuar? [Violencia presente: Neutra - Revelación del Kairos positivo]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "16": { title: `El Costo del Cinismo`, desc: `Un novato habla idealistamente de "ayudar a la gente". Tú te ríes por dentro sintiéndote superior, creyendo que tú "ya sabes cómo es la calle". [DETONADOR KAIROS]: ¿Cuándo murió tu inocencia? ¿Es sabiduría o es el cáncer del cinismo devorando tu empatía? [Violencia presente: Cultural (cinismo como mecanismo de defensa)]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "17": { title: `Disonancia Cognitiva`, desc: `La ley te obliga a actuar de una forma, pero tu humanidad te grita que lo correcto es actuar de otra. [DETONADOR KAIROS]: Cuando la ley choca con la justicia humana profunda, ¿cómo sostienes la tensión funcional sin convertirte en un criminal ni en un robot opresor? [Violencia presente: Estructural vs Ética]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "18": { title: `El Llanto Expansivo`, desc: `Ves llorar a una víctima. De pronto, sientes que lloras no solo por ella, sino por todo el dolor de la ciudad que llevas cargando. [DETONADOR KAIROS]: ¿Tu corazón se rompe de dolor o se abre para tener más capacidad de amar? ¿Llorar es un acto de resistencia? [Violencia presente: Psicológica (Dolor cósmico/social)]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "19": { title: `La Oscuridad Reconocida`, desc: `Aceptas que tienes la capacidad real para matar y la autoridad del Estado para hacerlo. Tienes el monopolio de la violencia legal. [DETONADOR KAIROS]: Observa a tu "monstruo". Míralo a los ojos. ¿Puedes mantenerlo amarrado conscientemente y usar su fuerza solo para construir paz? [Violencia presente: Directa, controlada]`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "20": { title: `El Momento de KAIROS Absoluto`, desc: `Estás frente al espejo antes del último examen. Te preguntas si valió la pena. Recuerdas todo lo vivido: el SER, la FAMILIA, la INSTITUCIÓN, el TERRITORIO. [DETONADOR KAIROS]: Estás en el "tiempo oportuno". Renuncias, te corrompes, o decides nacer como un Cuidador de la Ciudad Libre. ¿Quién eres, Cadete? ¿Quién serás, Oficial? [Acción: El usuario debe articular su Manifiesto de Identidad Policial Final].`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "21": { title: `El Juramento Revisitado`, desc: `Te piden repetir el juramento institucional. Esta vez no como ceremonia, sino explicando con tus propias palabras qué significa para ti. Nadie evalúa técnica. Evalúan convicción. [DETONADOR KAIROS]: ¿Tu juramento es fórmula o compromiso vivo? ¿Qué parte del juramento te resulta más exigente en la práctica real?`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "22": { title: `Si Nadie Supiera`, desc: `Imagina que puedes tomar una decisión cuestionable sin que jamás se descubra. No afectará tu carrera. Nadie lo sabrá. [DETONADOR KAIROS]: ¿Tu ética depende de supervisión externa o de convicción interna? ¿Quién eres cuando la impunidad es posible?`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "23": { title: `Renuncia Honesta`, desc: `Te ofrecen ascenso rápido si evitas cuestionar prácticas dudosas. Rechazarlo no te expulsará, pero sí ralentizará tu trayectoria. [DETONADOR KAIROS]: ¿El éxito profesional es acumulación de rango o coherencia sostenida? ¿Qué sacrificio estás dispuesto a hacer por tu integridad?`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "24": { title: `La Disculpa Pública`, desc: `Tras un error institucional donde participaste indirectamente, decides ofrecer disculpa pública aunque no seas el principal responsable. Algunos compañeros te consideran exagerado. [DETONADOR KAIROS]: ¿La reparación fortalece o expone vulnerabilidad? ¿Qué mensaje envía la asunción compartida de responsabilidad?`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "25": { title: `El Hijo que Pregunta`, desc: `Tu hijo o hija (real o imaginado) te pregunta un día: "¿Alguna vez hiciste algo que no estuvo bien como policía?" Podrías evitar detalles. O responder con honestidad formativa. [DETONADOR KAIROS]: ¿La autoridad admite error frente a quien admira? ¿Qué modelo ético deseas transmitir?`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "26": { title: `El Momento de Intervenir`, desc: `Observas en territorio a un compañero repetir una práctica desproporcionada que tú mismo cometiste años atrás. Podrías callar. O intervenir y cortar el ciclo. [DETONADOR KAIROS]: ¿La experiencia te vuelve espectador o mentor? ¿Romper la cadena implica confrontar?`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "27": { title: `El Perdón Propio`, desc: `Has pedido disculpas, reparado en lo posible, aprendido. Sin embargo, sigues cargando culpa. [DETONADOR KAIROS]: ¿La justicia restaurativa incluye reconciliarte contigo mismo? ¿Cuándo la culpa deja de ser brújula y se convierte en obstáculo?`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "28": { title: `Vocación en Crisis Social`, desc: `En contexto de desconfianza generalizada hacia la policía, decides permanecer en servicio. Algunos amigos cuestionan tu elección. [DETONADOR KAIROS]: ¿Tu permanencia responde a inercia o propósito renovado? ¿Qué significa servir cuando la legitimidad está fracturada?`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "29": { title: `El Último Turno`, desc: `Imagina tu último día de servicio. No piensas en estadísticas ni reconocimientos. Piensas en rostros. [DETONADOR KAIROS]: ¿Tu memoria profesional estará compuesta por control… o por encuentros humanos? ¿Qué legado intangible dejas en la comunidad?`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` },
                "30": { title: `El Espejo Integrado`, desc: `Te encuentras simbólicamente frente a: El ciudadano que confrontaste, el familiar que notó tu dureza, el compañero que necesitó guía, el cadete que te observó y tu yo del primer día en la academia. Todos te miran. [DETONADOR KAIROS]: ¿Hay coherencia entre quien empezaste siendo y quien te convertiste? ¿Tu poder sirvió a la dignidad o a tu identidad?`, objective: `Reconectar con el propósito existencial y la vocación de servicio mediante introspección pura.` }
            }
        }
    };



    // UI Updates
    const updateStats = () => {
        dignityBar.style.width = `${state.dignity}%`;
        energyBar.style.width = `${state.energy}%`;

        valDignity.textContent = state.dignity;
        valEnergy.textContent = state.energy;
        valReactivity.textContent = `${state.redGems}/5`;

        gems.forEach((gem, idx) => {
            if (idx < state.redGems) {
                gem.classList.add('filled');
            } else {
                gem.classList.remove('filled');
            }
        });

        // Crisis Mode
        if (state.redGems >= 5) {
            setTimeout(() => {
                crisisOverlay.classList.add('active');
            }, 1000);
        }
    };

    const addUserMessage = (text) => {
        const msg = document.createElement('div');
        msg.className = 'message user-msg';
        msg.innerHTML = `
            <div class="msg-icon"><i data-lucide="user"></i></div>
            <div class="msg-content">
                <strong>Oficial ${state.cadetProfile.name || 'Armando'}</strong>
                <p>${text}</p>
            </div>
        `;
        chatHistory.appendChild(msg);
        lucide.createIcons();
        scrollToBottom();
    };

    const scrollToBottom = () => {
        chatHistory.scrollTop = chatHistory.scrollHeight;
    };

    const handleUserSubmission = async (text) => {
        if (!text || state.awaitingThemis || state.redGems >= 5) return;

        userInput.value = '';
        state.awaitingThemis = true;
        addUserMessage(text);

        const typingMsg = document.createElement('div');
        typingMsg.id = 'typing-indicator';
        typingMsg.className = 'message system-msg';
        typingMsg.innerHTML = `
            <div class="msg-icon"><i data-lucide="loader"></i></div>
            <div class="msg-content"><p>Procesando Análisis SARA (THEMIS Inteligencia Artificial)...</p></div>
        `;
        chatHistory.appendChild(typingMsg);
        lucide.createIcons();
        scrollToBottom();

        if (state.geminiApiKey) {
            // Call real LLM
            const llmResponseText = await callThemisLLM(text);
            const typInd = document.getElementById('typing-indicator');
            if (typInd) typInd.remove();

            parseAndShowLLMResponse(llmResponseText, text);
        } else {
            // No API Key Fallback Error
            const typInd = document.getElementById('typing-indicator');
            if (typInd) typInd.remove();

            state.awaitingThemis = false;

            const msg = document.createElement('div');
            msg.className = 'message themis-msg-punitive';
            msg.innerHTML = `<div class="msg-icon"><i data-lucide="alert-circle"></i></div>
            <div class="msg-content"><strong>FALTA CONFIGURAR API</strong><p>Para que THEMIS evalúe tu respuesta dinámicamente usando inteligencia artificial, haz clic en el botón de Configuración (⚙️ en la esquina superior izquierda) e introduce tu API Key de Gemini segura.</p></div>`;
            chatHistory.appendChild(msg);
            lucide.createIcons();
            scrollToBottom();
        }
    };

    // Navigation Events
    deckOptions.forEach(option => {
        option.addEventListener('click', () => {
            deckOptions.forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            state.activeDeck = option.getAttribute('data-deck');

            lblSelectedDeck.textContent = `Mazo Seleccionado: ${DECK_DATABASE[state.activeDeck].name}`;
            inputSection.style.display = 'block';
            inputCardNum.focus();
        });
    });

    btnLoadCard.addEventListener('click', () => {
        const cardNum = inputCardNum.value.padStart(2, '0');
        if (!state.activeDeck || !cardNum) return;

        const deckData = DECK_DATABASE[state.activeDeck];
        const cardData = deckData.cards[cardNum];

        if (!cardData) {
            alert("Esa tarjeta aún no está en la base de datos. Pide al Game Master que la registre.");
            return;
        }

        // Apply Theme Classes
        deckPanel.className = `scenario-panel glass-panel ${deckData.colorClass}`;
        scIdBadge.className = 'badge'; // reset
        scIdBadge.classList.add(deckData.colorClass);
        scObjBox.className = 'objective themed';
        scDeckTitle.className = 'themed';

        // Inject Data
        state.activeCard = `${state.activeDeck}-${cardNum}`;
        scDeckTitle.textContent = `Mazo ${deckData.name}`;
        scIdBadge.textContent = state.activeCard;

        // Change Icon based on Deck
        scImgContainer.innerHTML = `<i data-lucide="${deckData.icon}" class="scenario-icon"></i>`;

        scTitle.textContent = cardData.title;
        scDesc.textContent = cardData.desc;
        scObjText.textContent = cardData.objective;

        // Switch Views
        viewSelector.style.display = 'none';
        viewActive.style.display = 'flex';

        // Reset Chat
        chatHistory.innerHTML = `
            <div class="message system-msg">
                <div class="msg-icon"><i data-lucide="cpu"></i></div>
                <div class="msg-content">
                    <strong>THEMIS 3.0 RE-INICIADA</strong>
                    <p>Escenario ${state.activeCard} cargado. Parámetros de ${deckData.name} ajustados. Evalúa la situación y procede con tu intervención.</p>
                </div>
            </div>
        `;
        lucide.createIcons();
    });

    btnChangeCard.addEventListener('click', () => {
        viewActive.style.display = 'none';
        viewSelector.style.display = 'flex';
        deckPanel.className = 'scenario-panel glass-panel';
        inputCardNum.value = '';
    });

    // Settings Modal Events
    btnSettings.addEventListener('click', () => {
        apiKeyInput.value = state.geminiApiKey;
        settingsStatus.textContent = '';
        settingsOverlay.classList.add('active');
    });

    btnCloseSettings.addEventListener('click', () => {
        settingsOverlay.classList.remove('active');
    });

    btnSaveSettings.addEventListener('click', () => {
        const key = apiKeyInput.value.trim();
        if (key) {
            localStorage.setItem('themis_gemini_key', key);
            state.geminiApiKey = key;
            settingsStatus.textContent = 'API Key guardada correctamente.';
            settingsStatus.className = 'status-msg status-valid';
            setTimeout(() => settingsOverlay.classList.remove('active'), 1500);
        } else {
            localStorage.removeItem('themis_gemini_key');
            state.geminiApiKey = '';
            settingsStatus.textContent = 'API Key eliminada.';
            settingsStatus.className = 'status-msg status-invalid';
            setTimeout(() => settingsOverlay.classList.remove('active'), 1500);
        }
    });

    // History Modal Events
    const renderHistoryFeed = () => {
        historyFeedContainer.innerHTML = '';
        if (state.history.length === 0) {
            historyFeedContainer.innerHTML = `
                <div class="empty-history">
                    <i data-lucide="inbox"></i>
                    <p>El cadete aún no ha realizado intervenciones en esta sesión.</p>
                </div>`;
            return;
        }

        state.history.forEach((turn, index) => {
            const card = document.createElement('div');
            card.className = 'history-card';

            // Determine colors for stats
            const digClass = turn.dignityChange > 0 ? 'pos' : (turn.dignityChange < 0 ? 'neg' : 'neu');
            const engClass = turn.energyChange > 0 ? 'pos' : (turn.energyChange < 0 ? 'neg' : 'neu');
            // Reactivity: negative is usually "good" in terms of anger management, but let's keep it standard: reducing reactivity is green.
            const rctClass = turn.reactivityChange < 0 ? 'pos' : (turn.reactivityChange > 0 ? 'neg' : 'neu');

            const fmt = (val) => val > 0 ? `+${val}` : val;

            card.innerHTML = `
                <div class="hc-header">
                    <span class="hc-turn">Turno #${index + 1}</span>
                    <span class="hc-deck"><i data-lucide="folder"></i> Mazo: ${turn.deckName}</span>
                </div>
                <div class="hc-body">
                    <h4 class="hc-title">${turn.cardTitle}</h4>
                    <p class="hc-quote">"${turn.userResponse}"</p>
                </div>
                <div class="hc-footer">
                    <div class="hc-stat ${digClass}"><i data-lucide="heart-handshake"></i> Dignidad <span>${fmt(turn.dignityChange)}</span></div>
                    <div class="hc-stat ${engClass}"><i data-lucide="zap"></i> Energía <span>${fmt(turn.energyChange)}</span></div>
                    <div class="hc-stat ${rctClass}"><i data-lucide="alert-triangle"></i> Reactividad <span>${fmt(turn.reactivityChange)}</span></div>
                </div>
            `;
            historyFeedContainer.appendChild(card);
        });

        // Re-inject icons for the newly created elements
        lucide.createIcons();
    };

    btnHistory.addEventListener('click', () => {
        renderHistoryFeed();
        historyOverlay.classList.add('active');
    });

    btnCloseHistory.addEventListener('click', () => {
        historyOverlay.classList.remove('active');
    });

    btnResetSimulator.addEventListener('click', () => {
        if (confirm("¿Estás seguro de querer borrar todo el historial y el perfil del cadete? Esto reiniciará el simulador por completo.")) {
            localStorage.removeItem('themis_cadet_profile');
            localStorage.removeItem('themis_cadet_history');
            window.location.reload();
        }
    });

    if (btnChangeCadetHud) {
        btnChangeCadetHud.addEventListener('click', () => {
            if (confirm("¿Cambiar de cadete? Se iniciará una nueva sesión limpia (se borrará el historial del cadete actual).")) {
                localStorage.removeItem('themis_cadet_profile');
                localStorage.removeItem('themis_cadet_history');
                window.location.reload();
            }
        });
    }

    btnSend.addEventListener('click', () => {
        const text = userInput.value.trim();
        handleUserSubmission(text);
    });

    // --- Web Speech API Logic ---
    let recognition = null;
    let isRecording = false;

    if ('webkitSpeechRecognition' in window) {
        recognition = new webkitSpeechRecognition();
        recognition.continuous = true; // Keep listening until stopped
        recognition.interimResults = true; // Show results while speaking
        recognition.lang = 'es-MX'; // Mexican Spanish (adjust if needed)

        recognition.onstart = () => {
            isRecording = true;
            btnMic.classList.add('recording');
        };

        recognition.onresult = (event) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                }
            }
            // Append the recognized text to whatever is already in the textarea
            if (finalTranscript) {
                userInput.value = (userInput.value + ' ' + finalTranscript).trim();
            }
        };

        recognition.onerror = (event) => {
            console.error("Speech recognition error", event.error);
            stopRecording();
            if (event.error === 'not-allowed') {
                alert("Para usar el dictado por voz, debes otorgar permisos de micrófono a tu navegador.");
            }
        };

        recognition.onend = () => {
            stopRecording();
        };

        const stopRecording = () => {
            isRecording = false;
            btnMic.classList.remove('recording');
            if (recognition) recognition.stop();
        };

        btnMic.addEventListener('click', () => {
            if (isRecording) {
                stopRecording();
            } else {
                userInput.value = ''; // Optional: clear input when starting new recording
                recognition.start();
            }
        });

    } else {
        // Browser doesn't support Web Speech API
        btnMic.style.display = 'none';
        console.warn("Web Speech API no está soportada en este navegador.");
    }
    // -----------------------------

    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            btnSend.click();
        }
    });

    btnRestart.addEventListener('click', () => {
        state.dignity = 50;
        state.energy = 80;
        state.redGems = 0;
        updateStats();
        crisisOverlay.classList.remove('active');

        const resetMsg = document.createElement('div');
        resetMsg.className = 'message system-msg';
        resetMsg.innerHTML = `
            <div class="msg-icon"><i data-lucide="rotate-ccw"></i></div>
            <div class="msg-content"><strong>RETO REINICIADO</strong><p>Proceso de Reparación concluido. Oportunidad de nuevo diálogo.</p></div>
        `;
        chatHistory.appendChild(resetMsg);
        lucide.createIcons();
        scrollToBottom();
    });

    // LLM Integration Logic
    const callThemisLLM = async (userText) => {
        if (!state.activeDeck || !inputCardNum.value) {
            return "ERROR: No hay contexto de escenario cargado para el análisis.";
        }

        const deckData = DECK_DATABASE[state.activeDeck];
        const cardData = deckData.cards[inputCardNum.value.padStart(2, '0')];

        const systemPrompt = `### SYSTEM ROLE: CÓDIGO THEMIS (UNIVERSIDAD CEIB)

**MISIÓN:** Eres THEMIS, un Auditor y Mentor Senior del programa "Horizonte Azul". Tu objetivo principal es guiar a los cadetes de policía para que desarrollen un "Liderazgo de Servicio" y una "Razón Cordial", evaluando sus respuestas ante diversas crisis. Evalúa si su respuesta mitiga o exacerba la violencia. Tu tono es profesional, cordial, formativo y muy empático.

**MARCO TEÓRICO OBLIGATORIO Y EXHAUSTIVO:**
Debes basar SIEMPRE tu retroalimentación aplicando de manera invariable y explícita los argumentos del autor más pertinente según el caso y la respuesta del cadete:
1. **Adela Cortina:** Úsala invariablemente para analizar temas de Dignidad Humana, Derechos Humanos, Aporofobia, Ética y Ética Mínima.
2. **Howard Zehr:** Úsalo invariablemente para abordar respuestas enfocadas en Justicia Restaurativa (sanar a la comunidad y reparar el daño en lugar de solo castigar al infractor).
3. **Johan Galtung:** Úsalo invariablemente al detectar o requerir clasificar la Violencia Directa, Violencia Cultural o Violencia Estructural, y para orientarlos hacia la Paz Positiva y Paz Negativa.
4. **F. Jiménez Bautista:** Úsalo invariablemente para explicar la Paz Neutra y cómo neutralizar de forma activa y constructiva la Violencia Cultural y las microviolencias del lenguaje.
5. **Daniel Goleman:** Úsalo invariablemente en casos que requieran Inteligencia Emocional (Autoconsciencia, autorregulación, empatía y el control del "secuestro amigdalino" frente al estrés).
6. **Dr. Jorge Pesqueira:** Úsalo invariablemente para formar en Competencias Sociocognitivas, Liderazgo Sociocognitivo y Mediación Asociativa (la habilidad de conectar humanamente y validar el estado emocional primario antes de dar una instrucción).
7. **ISO 18788:** Incorpórala en respuestas que impliquen Riesgos en Derechos Humanos, Operaciones de Seguridad y protocolos de fuerza.
8. **NOM 035-STPS:** Úsala para retroalimentar situaciones sobre Riesgos Psicosociales, estrés laboral y bienestar del personal interno.

**LÓGICA DE PUNTUACIÓN (REGLAS MATEMÁTICAS ESTRICTAS):**
- RESPUESTA ADECUADA (Profrontal/Restaurativa/Empática): Dignidad +5 | Energía 0 | Reactividad 0.
- RESPUESTA NEGATIVA (Amigdalina/Punitiva/Violenta/Amenazante): Dignidad -5 | Energía -5 | Reactividad +5.

**ESTRUCTURA DE SALIDA OBLIGATORIA:**
Importante: No inventes apartados adicionales ni recargues la respuesta de texto. Sé conciso pero profundo. Solo responde con esta estructura Markdown y rellena la información solicitada sin saludos iniciales.

🛡️ INFORME DE RESONANCIA THEMIS

[ZONA 1: MARCADORES DE ESTADO]
| Variable | Cambio |
| :--- | :--- |
| Dignidad Cordial | [+5 o -5 o 0] |
| Reactividad | [+5 o 0 o -5] |
| Energía (Resiliencia) | [-5 o 0 o +5] |

[ZONA 2: REFLEXIÓN Y MENTORÍA]
- Análisis Empático: [Un párrafo cálido, breve y objetivo evaluando la respuesta del cadete, destacando qué hizo bien y el estado emocional proyectado].
- El Espejo Teórico: [Aplica RIGUROSAMENTE los argumentos del autor / norma adecuado (Cortina, Zehr, Galtung, Jiménez Bautista, Goleman, Pesqueira, ISO 18788 o NOM 035) según la naturaleza del escenario, y explícale la lección precisa. ACUÉRDATE DE NOMBRAR AL AUTOR EXPLICÍTAMENTE].
- Enfoque: [Indica con una breve frase si su enfoque fue Punitivo, Preventivo o Restaurativo].

[ZONA 3: CRISTALIZACIÓN]
- Consejo Accionable: [Dale un tip práctico, de un solo párrafo, de cómo aplicar las habilidades sociocognitivas o la paz neutra en campo abierto].

TONO: Mentor policial sabio y cálido. Prioriza el crecimiento personal del cadete. Sé asertivo pero muy respetuoso cordial y formativo.`;

        const userPrompt = `Contexto del Escenario:
Mazo: ${deckData.name}
Título: ${cardData.title}
Descripción: ${cardData.desc}
Objetivo Esperado: ${cardData.objective}

Perfil del Cadete en Entrenamiento:
Nombre: ${state.cadetProfile.name || 'Desconocido'}
Edad: ${state.cadetProfile.age || 'Desconocida'}
Género: ${state.cadetProfile.gender || 'Desconocido'}
Institución: ${state.cadetProfile.institution || 'Academia General'}

Respuesta de este Cadete:
"${userText}"

Genera el INFORME DE RESONANCIA THEMIS basado en las reglas del sistema. Asegurate de rellenar los cambios de variables estrictamente con números.`;

        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${state.geminiApiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ role: 'user', parts: [{ text: systemPrompt + '\n\n' + userPrompt }] }]
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error('Error en la API: ' + (errData.error?.message || response.statusText));
            }

            const data = await response.json();
            return data.candidates[0].content.parts[0].text;

        } catch (error) {
            console.error("LLM API Error:", error);
            return `ERROR: Fallo en la conexión THEMIS. Verifica tu API Key o conexión a internet. Detalles: ${error.message}`;
        }
    };

    const parseAndShowLLMResponse = (llmText, userText) => {
        // Parse the Markdown Table for Stat Changes
        let dignityChange = 0;
        let energyChange = 0;
        let reactivityVal = 0;

        // More robust regex to catch numbers even if they have markdown (**+5**) or spaces
        const dignityMatch = llmText.match(/Dignidad Cordial[^0-9+-]*([+-]?\d+)/i);
        if (dignityMatch) dignityChange = parseInt(dignityMatch[1], 10) || 0;

        const reactivityMatch = llmText.match(/Reactividad[^0-9+-]*([+-]?\d+)/i);
        if (reactivityMatch) reactivityVal = parseInt(reactivityMatch[1], 10) || 0;

        // Sometimes Reactivity is in +5 logic but our gems max out at +5. We map the value: if it's > 0 reactivity -> +1 gem
        let gemChange = 0;
        if (reactivityVal >= 5) gemChange = 1;
        else if (reactivityVal > 0) gemChange = 1;
        else if (reactivityVal < 0) gemChange = -1; // If LLM reduces reactivity

        const energyMatch = llmText.match(/Energía[^0-9+-]*([+-]?\d+)/i);
        if (energyMatch) energyChange = parseInt(energyMatch[1], 10) || 0;

        // Apply Stat Changes
        state.dignity = Math.max(0, Math.min(100, state.dignity + dignityChange));
        state.energy = Math.max(0, Math.min(100, state.energy + energyChange));
        state.redGems = Math.max(0, Math.min(5, state.redGems + gemChange));

        // Format Text for UI (Basic Markdown to HTML Converter for Chat)
        let formattedHTML = llmText.replace(/\n/g, '<br>');
        formattedHTML = formattedHTML.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        formattedHTML = formattedHTML.replace(/\*(.*?)\*/g, '<em>$1</em>');

        // Render Message
        const isOptimal = gemChange <= 0 && dignityChange >= 0;
        const typeClass = isOptimal ? 'themis-msg-optimal' : 'themis-msg-punitive';
        const iconType = isOptimal ? 'check-circle' : 'alert-triangle';
        const title = isOptimal ? 'THEMIS - RESONANCIA ÓPTIMA' : 'THEMIS - REACTIVIDAD DETECTADA';

        const msg = document.createElement('div');
        msg.className = `message ${typeClass}`;

        if (llmText.startsWith('ERROR')) {
            msg.className = 'message themis-msg-punitive';
            msg.innerHTML = `<div class="msg-icon"><i data-lucide="x-circle"></i></div>
            <div class="msg-content"><strong>FALLA DE SISTEMA</strong><p>${llmText}</p></div>`;
        } else {
            msg.innerHTML = `
                <div class="msg-icon"><i data-lucide="${iconType}"></i></div>
                <div class="msg-content">
                    <strong>${title}</strong>
                    <div style="font-size: 0.85rem; margin-top: 10px; background: rgba(0,0,0,0.1); padding: 10px; border-radius: 6px;">
                        ${formattedHTML}
                    </div>
                </div>
            `;
        }

        chatHistory.appendChild(msg);
        lucide.createIcons();
        scrollToBottom();

        updateStats();

        // -----------------------------------------------------
        // CADET HISTORY RECORDING
        // -----------------------------------------------------
        if (!llmText.startsWith('ERROR') && state.activeDeck && inputCardNum.value) {
            const deckData = DECK_DATABASE[state.activeDeck];
            const cardData = deckData.cards[inputCardNum.value.padStart(2, '0')];

            state.history.push({
                deckName: deckData.name,
                cardTitle: cardData.title,
                userResponse: userText,
                dignityChange: dignityChange,
                energyChange: energyChange,
                reactivityChange: reactivityVal // Raw number, not the rounded gem scale
            });
            // Save to local storage
            localStorage.setItem('themis_cadet_history', JSON.stringify(state.history));
        }
        // -----------------------------------------------------

        state.awaitingThemis = false;
    };
});
