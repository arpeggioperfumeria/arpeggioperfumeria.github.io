// Datos de la tienda que llenas tú. Lo que dejes vacío no sale en la página.
const TIENDA={
  // Dirección pública de la página cuando la subas (ej. 'https://arpeggio.do/'). Con ella, los enlaces de "Compartir"
  // abren directo el perfume y en WhatsApp sale la foto del frasco.
  url:'https://arpeggioperfumeria.github.io/3d/',
  pago:['Efectivo','Tarjeta'],                 // sale de tu hoja de pedidos (así te han pagado)
  entrega:{
    zona:'Santo Domingo',
    tiempo:'',                                  // ej. 'El mismo día o al día siguiente'
    costo:'',                                   // ej. 'Gratis en el Distrito Nacional · RD$200 fuera'
    nota:'Coordinamos la entrega contigo por WhatsApp.'
  },
  // Reseñas reales de tus clientes (con su permiso). Una por línea, así:
  // {nombre:'Carla M.', texto:'Me duró todo el día, me lo pidieron en la oficina.', perfume:'E87', estrellas:5, foto:'img/resenas/carla.jpg'},
  resenas:[
  ]
};
