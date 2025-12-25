import React, { createContext, useState, useContext, ReactNode } from 'react';

type Language = 'en' | 'es';

const translations = {
  en: {
    nav: { play: "Play", search: "Find Match", community: "Community", market: "Marketplace", profile: "Profile", settings: "Settings", leaderboard: "Leaderboard", login: "Log In", pozo: "Tournaments" },
    landing: {
      badge: "Join the #1 Padel Community",
      heroTitle: "Master the Court.",
      heroSubtitle: "Join La Red.",
      heroDesc: "The ultimate platform for Padel enthusiasts. Compete in local leagues, find your perfect doubles partner, and elevate your game.",
      getStarted: "Get Started",
      activePlayers: "Active players near you",
      featuresTitle: "Your Padel Journey Starts Here",
      featuresDesc: "Everything you need to elevate your game, accessible in one intuitive platform.",
      compete: "Compete",
      competeDesc: "Join competitive leagues and tournaments near you. Climb the rankings and show your skills.",
      connect: "Connect",
      connectDesc: "Find your perfect doubles partner. Filter by skill level, availability, and location.",
      gear: "Gear Up",
      gearDesc: "Access exclusive pro-level gear reviews and shop the latest rackets and apparel.",
      login: "Log In",
      signup: "Sign Up"
    },
    footer: {
      about: "About Us",
      shop: "Shop",
      privacy: "Privacy Policy",
      terms: "Terms of Service",
      faq: "Q&A / Help",
      rights: "© 2024 La Red Padel Community. All rights reserved."
    },
    legal: {
      aboutTitle: "About La Red",
      aboutText: "La Red was born from a simple passion: the love for Padel. We are a community-driven platform designed to connect players of all levels, from beginners stepping onto the court for the first time to seasoned pros looking for their next challenge. Our mission is to make Padel accessible, competitive, and social for everyone.",
      aboutMission: "Our Mission: To digitize the Padel experience while keeping the human connection at its core.",
      privacyTitle: "Privacy Policy",
      privacyText: "At La Red, we value your privacy. We collect only the data necessary to improve your experience on the court. Your location is used solely to find matches and clubs near you. We do not sell your personal data to third parties.",
      privacyCommitment: "Your trust is our trophy.",
      termsTitle: "Terms of Service",
      termsText: "By using La Red, you agree to play fair. Respect your opponents, honor your match bookings, and treat the facilities with care. We maintain a zero-tolerance policy for unsportsmanlike conduct.",
      termsRule: "Rule #1: Enjoy the game."
    },
    faq: {
        title: "Frequently Asked Questions",
        subtitle: "Learn how to get the most out of La Red",
        q1: "How do I find a match?",
        a1: "Go to 'Find Match' to see all open games. You can filter by date, location, and ELO level. If you see a match you like, click 'Join'.",
        q2: "How do I create a tournament (Pozo)?",
        a2: "In the 'Tournaments' section, click 'New Tournament'. You can set the format (League, Americano), number of courts, and match duration. Once created, you can add teams and generate the fixture automatically.",
        q3: "What is the ELO system?",
        a3: "ELO is a rating system that represents your skill level. You gain points by winning matches (especially against higher-ranked opponents) and lose points by losing. It helps ensure fair matchups.",
        q4: "How does the Marketplace work?",
        a4: "The Marketplace connects players to buy and sell gear. You can list items for free. To contact a seller, simply click the WhatsApp button on the product page.",
        q5: "Can I track my stats?",
        a5: "Yes! Your profile tracks your wins, losses, streak, and level progress. You also earn XP and unlock achievements as you play.",
        q6: "Is it free?",
        a6: "Yes! La Red is currently 100% free for all players. Enjoy unlimited match creation, tournament hosting, and analytics at no cost."
    },
    dashboard: {
      hello: "Pura Vida",
      ready: "Ready to improve your ranking today?",
      level: "Level",
      wins: "Wins",
      streak: "Streak",
      createMatch: "Create Match",
      createDesc: "Book a court, set the level and challenge the community.",
      createBtn: "Create now",
      joinMatch: "Join Match",
      joinDesc: "Find open matches of your level near you.",
      joinBtn: "Find matches",
      upcoming: "Upcoming Matches",
      calendar: "View calendar",
      today: "Today",
      confirmed: "CONFIRMED",
      details: "View Details",
      market: "Marketplace",
      viewProduct: "View Product",
      org: "Host",
      player: "Player",
      palas: "Rackets",
      createModal: {
        title: "Host a Match",
        location: "Location / Club",
        court: "Court Number",
        time: "Time",
        type: "Type",
        gender: "Gender Category",
        elo: "Level Range",
        price: "Price per Player",
        players: "Players Needed",
        submit: "Create Match",
        indoor: "Indoor",
        outdoor: "Outdoor",
        urgent: "Urgent (Need players now)"
      }
    },
    findMatch: {
      titleMatches: "Find Match",
      titleCourts: "Find Courts (AI)",
      descMatches: "matches available matching your level",
      descCourts: "Use AI to find the best clubs in your area",
      matchesBtn: "Matches",
      courtsBtn: "Clubs (AI)",
      filters: "Filters",
      clear: "Clear all",
      location: "Location",
      searchPlaceholder: "Search club or city (e.g. Escazú)",
      date: "Date",
      today: "Today",
      tomorrow: "Tomorrow",
      elo: "ELO Level",
      apply: "Apply Filters",
      lastSpot: "Last Spot!",
      open: "Open",
      indoor: "Indoor",
      outdoor: "Outdoor",
      price: "Price",
      join: "Join",
      leave: "Leave",
      full: "Full",
      searchClubsTitle: "Encuentra Clubs Cercanos",
      searchClubsDesc: "Introduce tu ubicación y deja que Gemini encuentre los mejores clubs valorados en Google Maps.",
      searching: "Searching...",
      searchBtn: "Search Clubs",
      aiDisclaimer: "Results obtained via AI with real data from Google Maps.",
      viewMaps: "View on Google Maps",
      showFilters: "Show Filters",
      hideFilters: "Hide Filters"
    },
    setup: {
      title: "Build Your Player Identity",
      subtitle: "Customize your profile to find the perfect match on the court.",
      step2: "Step 2 of 3",
      complete: "65% Complete",
      whoAreYou: "Who are you on the court?",
      nameLabel: "Your Name",
      namePlaceholder: "e.g. Mae",
      defaultName: "New Player",
      customPhoto: "Custom Photo",
      upload: "Upload",
      genderLabel: "Gender",
      genderMale: "Male",
      genderFemale: "Female",
      genderMixed: "Mixed",
      whereDominate: "Where do you dominate?",
      backhand: "Backhand",
      forehand: "Forehand",
      whatsLevel: "What's your level?",
      new: "New",
      pro: "Pro",
      back: "Back",
      next: "Next Step",
      preview: "Live Preview",
      memberSince: "Member since 2024",
      courtSide: "Court Side",
      club: "Club",
      levelLabel: "Level",
      levelBeginnerTitle: "Beginner",
      levelBeginnerDesc: "You are just starting your journey. You're learning the rules, grip, and basic strokes. Focus is on keeping the ball in play at low speeds.",
      levelIntermediateTitle: "Intermediate",
      levelIntermediateDesc: "You can sustain rallies with medium pace and direction. You understand basic tactics (net vs baseline) and can defend using the glass walls.",
      levelAdvancedTitle: "Advanced Club Player",
      levelAdvancedDesc: "You master all spins (bandeja, vibora) and have excellent court coverage. You can change the rhythm of the point and identify opponent weaknesses.",
      levelProTitle: "Professional",
      levelProDesc: "Elite level. You possess superior physical conditioning, mental toughness, and tactical mastery. You compete in high-level tournaments."
    },
    profile: {
      edit: "Edit Profile",
      stats: "Statistics",
      recentActivity: "Recent Activity",
      favoriteCourt: "Favorite Court",
      bestShot: "Best Shot",
      ranking: "Global Ranking",
      save: "Save Changes",
      cancel: "Cancel",
      locationLabel: "Location",
      noMatches: "No matches played yet.",
      achievements: "Achievements",
      shots: {
        vibora: "Víbora",
        bandeja: "Bandeja",
        smash: "Smash X3",
        volley: "Volley",
        bajada: "Bajada de Pared",
        globo: "Globo"
      }
    },
    market: {
      title: "Marketplace",
      subtitle: "Buy and sell gear within the community",
      sellItem: "Sell Item",
      filters: "Filters",
      categories: {
        all: "All",
        rackets: "Rackets",
        shoes: "Shoes",
        apparel: "Apparel",
        accessories: "Accessories"
      },
      condition: {
        label: "Condition",
        new: "New",
        likeNew: "Like New",
        used: "Used"
      },
      form: {
        title: "Create Listing",
        nameLabel: "Product Name",
        priceLabel: "Price (CRC)",
        categoryLabel: "Category",
        conditionLabel: "Condition",
        descLabel: "Description",
        phoneLabel: "Phone Number (WhatsApp)",
        upload: "Upload Photo",
        submit: "Publish Listing"
      },
      contact: "Contact on WhatsApp",
      loginToContact: "Login to Contact",
      markAsSold: "Mark as Sold",
      sending: "Opening WhatsApp...",
      messageSent: "Message Sent!",
      posted: "Posted",
      free: "Free"
    },
    settings: {
        title: "Settings",
        subtitle: "Configure your app experience",
        enableAds: "Enable Monetization (Ads)",
        enableAdsDesc: "Show advertisements to support the platform.",
        placements: "Ad Placements",
        sidebarAd: "Sidebar Advertisement",
        dashboardAd: "Dashboard Banner"
    },
    leaderboard: {
        title: "Ranking",
        subtitle: "The best players in the community"
    },
    pozo: {
        title: "Tornaments",
        subtitle: "Americanos, Mexicanos & Leagues",
        create: "New Tournament",
        status: {
            registration: "Registering",
            active: "Live",
            completed: "Finished"
        },
        tabs: {
            standings: "Standings",
            matches: "Matches",
            teams: "Teams"
        },
        table: {
            team: "Team",
            p: "P",
            w: "W",
            l: "L",
            sets: "Sets",
            games: "Games",
            pts: "PTS"
        },
        matches: {
            live: "Live",
            set: "Set",
            court: "Court",
            update: "Update Score",
            finish: "Finish Match"
        },
        noPozos: "No active tournaments.",
        createDesc: "Setup a pro tournament structure in seconds."
    }
  },
  es: {
    nav: { play: "Jugar", search: "Buscar Partido", community: "Comunidad", market: "Tienda", profile: "Perfil", settings: "Ajustes", leaderboard: "Ranking", login: "Ingresar", pozo: "Torneos" },
    landing: {
      badge: "Únete a la Comunidad #1 de Padel",
      heroTitle: "Domina la Pista.",
      heroSubtitle: "Únete a La Red.",
      heroDesc: "La plataforma definitiva para amantes del Padel. Compite en clubes locales, encuentra tu pareja ideal y mejora tu juego.",
      getStarted: "Empezar",
      activePlayers: "Jugadores activos cerca",
      featuresTitle: "Tu viaje de Padel empieza aquí",
      featuresDesc: "Todo lo que necesitas para mejorar tu juego, accesible en una plataforma intuitiva.",
      compete: "Competir",
      competeDesc: "Únete a partidos competitivos cerca de ti. Sube en el ranking y demuestra tus habilidades.",
      connect: "Conectar",
      connectDesc: "Encuentra tu pareja perfecta. Filtra por nivel, disponibilidad y ubicación.",
      gear: "Equípate",
      gearDesc: "Accede a reseñas exclusivas y compra las últimas palas y ropa.",
      login: "Entrar",
      signup: "Registrarse"
    },
    footer: {
      about: "Sobre Nosotros",
      shop: "Tienda",
      privacy: "Política de Privacidad",
      terms: "Términos de Servicio",
      faq: "Preguntas Frecuentes",
      rights: "© 2024 La Red Padel Community. Todos los derechos reservados."
    },
    legal: {
      aboutTitle: "Sobre La Red",
      aboutText: "La Red nació de una simple pasión: el amor por el Padel. Somos una plataforma impulsada por la comunidad diseñada para conectar a jugadores de todos los niveles, desde principiantes que pisan la pista por primera vez hasta profesionales experimentados que buscan su próximo desafío. Nuestra misión es hacer que el Padel sea accesible, competitivo y social para todos.",
      aboutMission: "Nuestra Misión: Digitalizar la experiencia del Padel manteniendo la conexión humana en el centro.",
      privacyTitle: "Política de Privacidad",
      privacyText: "En La Red, valoramos tu privacidad. Recopilamos solo los datos necesarios para mejorar tu experiencia en la pista. Tu ubicación se utiliza únicamente para encontrar partidos y clubes cerca de ti. No vendemos tus datos personales a terceros.",
      privacyCommitment: "Tu confianza es nuestro trofeo.",
      termsTitle: "Términos de Servicio",
      termsText: "Al usar La Red, aceptas jugar limpio. Respeta a tus oponentes, cumple con tus reservas de partidos y trata las instalaciones con cuidado. Mantenemos una política de tolerancia cero ante conductas antideportivas.",
      termsRule: "Regla #1: Disfruta el juego."
    },
    faq: {
        title: "Preguntas Frecuentes",
        subtitle: "Aprende a sacar el máximo partido a La Red",
        q1: "¿Cómo encuentro un partido?",
        a1: "Ve a 'Buscar Partido' para ver los juegos abiertos. Puedes filtrar por fecha, ubicación y nivel ELO. Si ves uno que te gusta, haz clic en 'Unirse'.",
        q2: "¿Cómo creo un torneo (Pozo)?",
        a2: "En la sección 'Torneos', haz clic en 'Crear Torneo'. Puedes configurar el formato (Liga, Americano), pistas y duración. Una vez creado, añade equipos y genera el fixture automáticamente.",
        q3: "¿Qué es el sistema ELO?",
        a3: "El ELO es un sistema de puntuación que representa tu nivel de habilidad. Ganas puntos venciendo (especialmente a rivales mejores) y los pierdes al caer derrotado. Ayuda a equilibrar los partidos.",
        q4: "¿Cómo funciona la Tienda?",
        a4: "La tienda conecta jugadores para compra-venta. Publicar es gratis. Para contactar a un vendedor, usa el botón de WhatsApp en la ficha del producto.",
        q5: "¿Puedo ver mis estadísticas?",
        a5: "¡Sí! Tu perfil rastrea victorias, derrotas, rachas y progreso de nivel. También ganas XP y desbloqueas logros mientras juegas.",
        q6: "¿Es gratis?",
        a6: "¡Sí! La Red es 100% gratuita. Disfruta de todas las funciones como búsqueda de partidos, organización de torneos y estadísticas sin costo alguno."
    },
    dashboard: {
      hello: "Pura Vida",
      ready: "¿Listo para mejenguear hoy?",
      level: "Nivel",
      wins: "Victorias",
      streak: "Racha",
      createMatch: "Crear Partido",
      createDesc: "Reserva pista, establece nivel y desafía a la comunidad.",
      createBtn: "Crear ahora",
      joinMatch: "Unirse a Partido",
      joinDesc: "Encuentra partidos abiertos de tu nivel cerca de ti.",
      joinBtn: "Buscar partidos",
      upcoming: "Próximos Partidos",
      calendar: "Ver calendario",
      today: "Hoy",
      confirmed: "CONFIRMADO",
      details: "Ver Detalles",
      market: "Tienda",
      viewProduct: "Ver Producto",
      org: "Organizador",
      player: "Jugador",
      palas: "Palas",
      createModal: {
        title: "Organizar Partido",
        location: "Club / Ubicación",
        court: "Nº Pista",
        time: "Hora",
        type: "Tipo",
        gender: "Categoría",
        elo: "Nivel (Rango)",
        price: "Precio por Jugador",
        players: "Jugadores Faltantes",
        submit: "Publicar Partido",
        indoor: "Indoor",
        outdoor: "Outdoor",
        urgent: "Urgente (Se busca ya)"
      }
    },
    findMatch: {
      titleMatches: "Buscar Partido",
      titleCourts: "Buscar Pistas (IA)",
      descMatches: "partidos disponibles que coinciden con tu nivel",
      descCourts: "Usa la IA para encontrar los mejores clubs en tu zona",
      matchesBtn: "Partidos",
      courtsBtn: "Clubs (IA)",
      filters: "Filtros",
      clear: "Limpiar todo",
      location: "Ubicación",
      searchPlaceholder: "Buscar club o ciudad (ej. Escazú)",
      date: "Fecha",
      today: "Hoy",
      tomorrow: "Mañana",
      elo: "Nivel ELO",
      apply: "Aplicar Filtros",
      lastSpot: "¡Última Plaza!",
      open: "Abierto",
      indoor: "Indoor",
      outdoor: "Outdoor",
      price: "Precio",
      join: "Unirse",
      leave: "Salir",
      full: "Completo",
      searchClubsTitle: "Encuentra Clubs Cercanos",
      searchClubsDesc: "Introduce tu ubicación y deja que Gemini encuentre los mejores clubs valorados en Google Maps.",
      searching: "Buscando...",
      searchBtn: "Buscar Clubs",
      aiDisclaimer: "Resultados obtenidos mediante IA con datos reales de Google Maps.",
      viewMaps: "Ver en Google Maps",
      showFilters: "Mostrar Filtros",
      hideFilters: "Ocultar Filtros"
    },
    setup: {
      title: "Crea tu Identidad",
      subtitle: "Personaliza tu perfil para encontrar el partido perfecto.",
      step2: "Paso 2 de 3",
      complete: "65% Completado",
      whoAreYou: "¿Quién eres en la pista?",
      nameLabel: "Tu Nombre",
      namePlaceholder: "ej. Mae",
      defaultName: "Nuevo Jugador",
      customPhoto: "Foto Personal",
      upload: "Subir",
      genderLabel: "Género",
      genderMale: "Masculino",
      genderFemale: "Femenino",
      genderMixed: "Mixto",
      whereDominate: "¿Dónde dominas?",
      backhand: "Revés",
      forehand: "Drive",
      whatsLevel: "¿Cuál es tu nivel?",
      new: "Nuevo",
      pro: "Pro",
      back: "Atrás",
      next: "Siguiente Paso",
      preview: "Vista Previa",
      memberSince: "Miembro desde 2024",
      courtSide: "Lado",
      club: "Club",
      levelLabel: "Nivel",
      levelBeginnerTitle: "Principiante",
      levelBeginnerDesc: "Estás aprendiendo los fundamentos. Conoces las reglas y golpes básicos. Tu objetivo es mantener la bola en juego a ritmo lento.",
      levelIntermediateTitle: "Intermedio",
      levelIntermediateDesc: "Golpes consistentes y dirección controlada. Entiendes la táctica básica (red vs fondo) y empiezas a usar las paredes para defender.",
      levelAdvancedTitle: "Jugador Avanzado",
      levelAdvancedDesc: "Dominas todos los efectos (bandeja, víbora) y cubres bien la pista. Puedes cambiar el ritmo del punto y explotar las debilidades del rival.",
      levelProTitle: "Profesional",
      levelProDesc: "Nivel profesional. Condición física de élite, fortaleza mental y maestría táctica. Compites en torneos de alto nivel."
    },
    profile: {
      edit: "Editar Perfil",
      stats: "Estadísticas",
      recentActivity: "Actividad Reciente",
      favoriteCourt: "Pista Favorita",
      bestShot: "Mejor Golpe",
      ranking: "Ranking Global",
      save: "Guardar Cambios",
      cancel: "Cancelar",
      locationLabel: "Ubicación",
      noMatches: "Aún no has jugado partidos.",
      achievements: "Logros",
      shots: {
        vibora: "Víbora",
        bandeja: "Bandeja",
        smash: "Smash X3",
        volley: "Volea",
        bajada: "Bajada de Pared",
        globo: "Globo"
      }
    },
    market: {
      title: "Tienda",
      subtitle: "Compra y vende equipamiento en la comunidad",
      sellItem: "Vender Artículo",
      filters: "Filtros",
      categories: {
        all: "Todo",
        rackets: "Palas",
        shoes: "Zapatillas",
        apparel: "Ropa",
        accessories: "Accesorios"
      },
      condition: {
        label: "Estado",
        new: "Nuevo",
        likeNew: "Como Nuevo",
        used: "Usado"
      },
      form: {
        title: "Crear Anuncio",
        nameLabel: "Nombre del Producto",
        priceLabel: "Precio (CRC)",
        categoryLabel: "Categoría",
        conditionLabel: "Estado",
        descLabel: "Descripción",
        phoneLabel: "Teléfono (WhatsApp)",
        upload: "Subir Foto",
        submit: "Publicar Anuncio"
      },
      contact: "Contactar por WhatsApp",
      loginToContact: "Ingresa para Contactar",
      markAsSold: "Marcar como Vendido",
      sending: "Abriendo WhatsApp...",
      messageSent: "¡Mensaje Enviado!",
      posted: "Publicado",
      free: "Gratis"
    },
    settings: {
        title: "Ajustes",
        subtitle: "Configura tu experiencia en la app",
        enableAds: "Activar Monetización (Anuncios)",
        enableAdsDesc: "Muestra publicidad para apoyar a la plataforma.",
        placements: "Ubicación de Anuncios",
        sidebarAd: "Anuncio en Barra Lateral",
        dashboardAd: "Banner en Dashboard"
    },
    leaderboard: {
        title: "Ranking",
        subtitle: "Los mejores jugadores de la comunidad"
    },
    pozo: {
        title: "Torneos",
        subtitle: "Americanos, Mexicanos y Ligas",
        create: "Crear Torneo",
        status: {
            registration: "Inscripción",
            active: "En Curso",
            completed: "Finalizado"
        },
        tabs: {
            standings: "Clasificación",
            matches: "Partidos",
            teams: "Parejas"
        },
        table: {
            team: "Pareja",
            p: "J",
            w: "G",
            l: "P",
            sets: "Sets",
            games: "Juegos",
            pts: "PTS"
        },
        matches: {
            live: "En Vivo",
            set: "Set",
            court: "Pista",
            update: "Actualizar",
            finish: "Finalizar"
        },
        noPozos: "No hay torneos activos.",
        createDesc: "Organiza un torneo profesional en segundos."
    }
  }
};

const LanguageContext = createContext<{
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => any;
}>({
  language: 'es',
  setLanguage: () => {},
  t: () => ""
});

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('es');

  const t = (path: string) => {
    return path.split('.').reduce((obj, key) => obj?.[key], translations[language] as any) || path;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);