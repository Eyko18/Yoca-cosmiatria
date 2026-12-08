/**
 * YOKA Cosmiatría & Higiene Facial — Catálogo de Datos (JS + estructura JSON)
 * Compatible con apertura directa (file://) y servidor HTTP.
 */

window.YOKA_DATA = {
  brand: {
    name: "YOKA",
    tagline: "Cosmiatría Clínica & Higiene Facial",
    whatsapp: "+54 9 11 5555-0192",
    email: "hola@yokacosmiatria.com",
    address: "Av. Libertador 2480, Consultorio 4B",
    hours: "Lun a Sáb · 09:30 a 19:30 hs"
  },

  services: [
    {
      id: "srv-higiene-profunda",
      name: "Higienización Facial Profunda",
      badge: "Más Elegido",
      duration: "60 min",
      price: 32000,
      idealFor: ["mixta", "grasa", "seca", "sensible"],
      summary: "Protocolo base indispensable para oxigenar, desobstruir poros y equilibrar la barrera cutánea sin agredir la piel.",
      steps: [
        "Doble limpieza dermocosmética con pH balanceado",
        "Bruma térmica y ablandamiento córneo enzimático",
        "Extracción manual higiénica + espátula ultrasónica",
        "Alta frecuencia bactericida y descongestiva",
        "Máscara hidroplástica calmante y fotoprotección"
      ],
      image: "assets/images/facial-hygiene.jpg"
    },
    {
      id: "srv-hydra-detox",
      name: "Hydra-Detox Ultrasónico + Crio",
      badge: "Glow Inmediato",
      duration: "75 min",
      price: 44000,
      idealFor: ["mixta", "seca"],
      summary: "Higiene profunda combinada con infusión de ácido hialurónico de bajo peso molecular y crioterapia reafirmante.",
      steps: [
        "Limpieza con leche micelar de avena y pantenol",
        "Microexfoliación ultrasónica con punta de acero quirúrgico",
        "Infusión de sérum antioxidante + ácido hialurónico",
        "Masaje linfático con esferas frías (crioterapia)",
        "Sellado lipídico con ceramidas y FPS 50+"
      ],
      image: "assets/images/stock-serum-drop.jpg"
    },
    {
      id: "srv-seborregulador",
      name: "Protocolo Purificante & Poro Cero",
      badge: "Control Seborreico",
      duration: "65 min",
      price: 38000,
      idealFor: ["grasa", "mixta"],
      summary: "Diseñado para pieles con tendencia acneica, comedones o exceso de brillo. Regula el sebo sin resecar.",
      steps: [
        "Gel limpiador con ácido salicílico suave al 1%",
        "Vapor ozono localizado y extracción atraumática",
        "Peeling suave con ácido mandélico al 10%",
        "Máscara de arcilla blanca caolín + niacinamida",
        "Fototerapia LED azul bactericida (15 min)"
      ],
      image: "assets/images/hero-clinic.jpg"
    },
    {
      id: "srv-calma-barrera",
      name: "Higiene Reparadora Piel Sensible",
      badge: "Ultra Suave",
      duration: "55 min",
      price: 35000,
      idealFor: ["sensible", "seca"],
      summary: "Higienización sin vapor ni fricción agresiva, enfocada en rosácea leve, tirantez y pieles reactivas.",
      steps: [
        "Emulsión limpiadora sin sulfatos ni fragancias",
        "Peeling enzimático de calabaza y papaína",
        "Drenaje linfático facial descongestivo",
        "Máscara gel de centella asiática y alantoína",
        "Fototerapia LED roja antiinflamatoria"
      ],
      image: "assets/images/stock-spa-cream.jpg"
    }
  ],

  products: [
    {
      id: "prod-gel-limpiador",
      name: "Gel Limpiador Equilibrante pH 5.5",
      category: "limpieza",
      categoryLabel: "Limpieza",
      volume: "150 ml",
      price: 18500,
      actives: ["Centella Asiática", "Pantenol B5", "Coco-Glucoside"],
      skinTypes: ["mixta", "grasa", "sensible", "seca"],
      description: "Limpia impurezas y protector solar sin dejar sensación tirante. Respeta el manto ácido natural.",
      tag: "Paso 1 · Diario",
      image: "assets/images/cleanser-gel.jpg"
    },
    {
      id: "prod-mandelico",
      name: "Sérum Renovador Mandélico 10%",
      category: "serums",
      categoryLabel: "Sérums",
      volume: "30 ml",
      price: 26900,
      actives: ["Ácido Mandélico 10%", "Alantoína", "Té Verde"],
      skinTypes: ["mixta", "grasa"],
      description: "Exfoliante químico nocturno de molécula grande: afina poros, unifica textura y atenúa marcas post-acné.",
      tag: "Noche · Renovación",
      image: "assets/images/serum-amber.webp"
    },
    {
      id: "prod-hialuronico",
      name: "Sérum Hydra-Plump B5 + 3D Hialurónico",
      category: "serums",
      categoryLabel: "Sérums",
      volume: "30 ml",
      price: 28500,
      actives: ["Ácido Hialurónico Triple Peso", "Niacinamida 4%", "Vitamina B5"],
      skinTypes: ["seca", "mixta", "sensible", "grasa"],
      description: "Hidratación multinivel inmediata. Devuelve elasticidad, calma rojeces y potencia el efecto glow post-higiene.",
      tag: "Top Ventas",
      image: "assets/images/products-line.jpg"
    },
    {
      id: "prod-crema-ceramidas",
      name: "Emulsión Reparadora Ceramidas + Escualano",
      category: "hidratacion",
      categoryLabel: "Hidratación",
      volume: "50 ml",
      price: 24900,
      actives: ["Ceramidas NP/AP", "Escualano Vegetal", "Bisabolol"],
      skinTypes: ["seca", "sensible", "mixta"],
      description: "Textura seda de rápida absorción que sella la humedad y repara la barrera cutánea tras tratamientos en gabinete.",
      tag: "Post-Tratamiento",
      image: "assets/images/cream-ceramides.jpg"
    },
    {
      id: "prod-gel-oilfree",
      name: "Crema-Gel Seborreguladora Niacinamida 5%",
      category: "hidratacion",
      categoryLabel: "Hidratación",
      volume: "50 ml",
      price: 22800,
      actives: ["Niacinamida 5%", "Zinc PCA", "Ácido Hialurónico"],
      skinTypes: ["grasa", "mixta"],
      description: "Hidratación libre de aceites con acabado mate aterciopelado. Minimiza el brillo en zona T durante 12 horas.",
      tag: "Oil-Free",
      image: "assets/images/products-line.jpg"
    },
    {
      id: "prod-fps-mineral",
      name: "Fotoprotector Fluido Invisible FPS 50+",
      category: "proteccion",
      categoryLabel: "Protección Solar",
      volume: "50 ml",
      price: 25400,
      actives: ["Filtros UVA/UVB", "Vitamina E", "Ectoína"],
      skinTypes: ["mixta", "grasa", "seca", "sensible"],
      description: "Toque seco sin residuo blanco ni ardor ocular. Indispensable cada mañana después de tu rutina cosmiátrica.",
      tag: "Uso Diario Obligatorio",
      image: "assets/images/skin-radiance.jpg"
    }
  ],

  testimonials: [
    {
      name: "Valentina M.",
      treatment: "Higienización Facial Profunda + Sérum B5",
      quote: "Llegué con poros muy obstruidos y piel deshidratada. La extracción fue súper cuidadosa, salí sin marcas rojas y con la piel luminosa desde el primer día."
    },
    {
      name: "Luciana R.",
      treatment: "Protocolo Purificante & Mandélico 10%",
      quote: "Me armaron una rutina simple de 3 pasos que sí pude sostener. En un mes bajó muchísimo el brillo de la zona T y mejoró la textura."
    },
    {
      name: "Camila D.",
      treatment: "Higiene Reparadora Piel Sensible",
      quote: "Tengo rosácea leve y me daba miedo hacerme limpiezas. Acá adaptaron todo sin vapor y con activos calmantes. Un antes y un después."
    }
  ]
};
