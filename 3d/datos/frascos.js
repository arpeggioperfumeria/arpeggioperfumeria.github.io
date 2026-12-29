// Frascos para elegir: [número, ml]. Foto en img/frascos/<número>.webp
// Los demás frascos del proveedor están guardados en datos_proyecto/frascos/fotos_web.
const FRASCOS=[[27, 30], [55, 10]];

// Ficha de cada frasco (frasco.html?n=<número>).
// fotos: la primera es la que sale en la lista de frascos.
// medidas: escríbelas tal cual quieres que salgan, ej. alto:'9.1 cm'. Se puede usar alto, ancho, fondo, diametro y peso. Las que estén vacías no se muestran.
const FRASCO_INFO={
  27:{
    nombre:'Frasco Arpeggio',
    fotos:[['img/frascos/27.webp','Por delante'],['img/frascos/27-atras.webp','Por detrás']],
    desc:'Nuestro frasco de vidrio, con tapa negra y la etiqueta de Arpeggio por delante y por detrás. Tu perfume va listo para usar con atomizador.',
    datos:[['Capacidad','30 ml'],['Material','Vidrio transparente'],['Tapa','Negra'],['Salida','Atomizador (spray)'],['Etiqueta','Arpeggio, por delante y por detrás']],
    medidas:{alto:'9.1 cm',diametro:'3.8 cm',peso:'138 g'}
  },
  55:{
    nombre:'Atomizador de bolsillo',
    fotos:[['img/frascos/55.webp','Atomizador']],
    desc:'Atomizador negro y pequeño, para llevar tu perfume en la cartera o el bolsillo.',
    datos:[['Capacidad','10 ml'],['Color','Negro'],['Salida','Atomizador (spray)']],
    medidas:{alto:'',ancho:'',fondo:'',peso:''}
  }
};
