/**
 * Línea de desechables: árbol de categorías y ficha editorial de cada producto.
 *
 * Los precios, el costo y el inventario NO están aquí: salen del archivo que
 * mandó el cliente, `inventario-desechables-2026.csv`, y se cruzan por
 * `codigo`. Así el dato comercial sigue siendo el suyo y se puede volver a
 * importar cuando lo actualice, sin tocar los textos.
 *
 * Los 29 «departamentos» del POS del cliente eran su bodega, no una tienda:
 * veintinueve grupos, trece de ellos con tres productos o menos, y varios mal
 * rotulados (el grupo «TAPAS TRANSPARENTES» son vasos, y el «J1 BIO X 200» de
 * «ABARROTES» es un portacomidas). Aquí quedan ocho categorías por uso, que es
 * como compra un restaurante o una cafetería.
 */

export interface CategoriaDesechable {
  slug: string
  nombre: string
  descripcion: string
}

export interface FichaDesechable {
  /** Código del inventario del cliente. Es la clave contra el CSV y el SKU. */
  codigo: string
  nombre: string
  marca: string | null
  unidad: string
  /** slug de una de las CATEGORIAS de abajo. */
  categoria: string
  descripcion: string
}

export const DEPARTAMENTO: CategoriaDesechable = {
  slug: 'desechables',
  nombre: 'Desechables',
  descripcion:
    'Empaque y desechables para restaurantes, cafeterías, panaderías y operaciones de alto volumen: bolsas, vasos, platos, contenedores, papel y protección. Venta por paquete y por unidad, con factura electrónica y despacho programado.',
}

export const CATEGORIAS: CategoriaDesechable[] = [
  {
    slug: 'bolsas',
    nombre: 'Bolsas',
    descripcion:
      'Bolsas de papel kraft, de manija, transparentes, luminosas y negras para basura, en todas las medidas de uso diario.',
  },
  {
    slug: 'vasos-copas-y-tapas',
    nombre: 'Vasos, copas y tapas',
    descripcion:
      'Vasos plásticos y de cartón de 3.5 a 16 onzas, copas para salsa y postre, y domos para bebida fría.',
  },
  {
    slug: 'platos',
    nombre: 'Platos',
    descripcion: 'Platos pandos de 12 a 26 cm y platos hondos de 12 a 25 onzas para servicio y para llevar.',
  },
  {
    slug: 'contenedores-y-portacomidas',
    nombre: 'Contenedores y portacomidas',
    descripcion:
      'Portacomidas por paca, contenedores espumados y transparentes con tapa, y cajas para arepa, hamburguesa y perro.',
  },
  {
    slug: 'mesa-y-servicio',
    nombre: 'Mesa y servicio',
    descripcion: 'Cubiertos, pitillos, mezcladores, palillos y azúcar en porción: lo que acompaña cada pedido.',
  },
  {
    slug: 'papel-y-servilletas',
    nombre: 'Papel y servilletas',
    descripcion: 'Servilletas, toallas absorbentes, papel higiénico institucional y papel parafinado.',
  },
  {
    slug: 'aluminio-y-vinipel',
    nombre: 'Aluminio y vinipel',
    descripcion: 'Papel aluminio y moldes para horno, vinipel de cocina y film stretch para paletizado.',
  },
  {
    slug: 'proteccion-e-higiene',
    nombre: 'Protección e higiene',
    descripcion: 'Guantes de nitrilo y de manipulación, tapabocas y gorros para manipulación de alimentos.',
  },
]

export const DESECHABLES: FichaDesechable[] = [
  // --- Bolsas · papel kraft -------------------------------------------------
  {
    codigo: 'BOLSA KRAFT 1/2',
    nombre: 'Bolsa de Papel Kraft 1/2 Libra',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa de papel kraft de media libra para porciones pequeñas: fritos, pan, repostería y acompañamientos. El kraft resiste la grasa y deja respirar el producto, así que lo frito no se humedece como en bolsa plástica.',
  },
  {
    codigo: 'KRAF1',
    nombre: 'Bolsa de Papel Kraft 1 Libra',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa de papel kraft de una libra, la medida de mostrador en panadería y fruver. Resiste la grasa, se imprime bien con sello y se apila sin ocupar espacio.',
  },
  {
    codigo: 'KRAF2',
    nombre: 'Bolsa de Papel Kraft 2 Libras',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa de papel kraft de dos libras para pedidos medianos de panadería, granos o empaque de domicilio. Fondo reforzado para que el peso no abra la costura.',
  },
  {
    codigo: 'KRAF3',
    nombre: 'Bolsa de Papel Kraft 3 Libras',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa de papel kraft de tres libras para despacho de panadería, abarrotes a granel y pedidos para llevar que no necesitan manija.',
  },
  {
    codigo: 'KRAF4',
    nombre: 'Bolsa de Papel Kraft 4 Libras',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa de papel kraft de cuatro libras, para mercado y despacho de volumen. Alternativa en papel a la bolsa plástica donde el cliente pide empaque reciclable.',
  },
  {
    codigo: 'KRAF6',
    nombre: 'Bolsa de Papel Kraft 6 Libras',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'La bolsa kraft más grande de la línea, de seis libras: mercado completo, pedidos de panadería al por mayor y empaque de regalo corporativo.',
  },

  // --- Bolsas · manija ------------------------------------------------------
  {
    codigo: 'MANIJA1',
    nombre: 'Bolsa de Manija 1.5 Kg',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa de manija para cargas de hasta 1.5 kg: la medida de tienda de barrio, droguería y papelería. Manija troquelada que no corta la mano con el peso justo.',
  },
  {
    codigo: 'MANIJA2',
    nombre: 'Bolsa de Manija 2 Kg',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa de manija para hasta 2 kg, el tamaño más vendido en mostrador. Sirve igual para un domicilio pequeño que para una compra de paso.',
  },
  {
    codigo: 'MANIJA3',
    nombre: 'Bolsa de Manija 3 Kg',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa de manija para hasta 3 kg. Medida intermedia para fruver, carnicería y pedidos de restaurante que llevan bebida aparte.',
  },
  {
    codigo: 'MANIJA5',
    nombre: 'Bolsa de Manija 5 Kg',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa de manija para hasta 5 kg, calibre más grueso. Aguanta el mercado de la semana sin que la manija se estire.',
  },
  {
    codigo: 'BOLSA M',
    nombre: 'Bolsa de Manija 10 Kg',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa de manija de 10 kg para supermercado y autoservicio. Calibre alto para carga pesada: enlatados, bebidas y productos de aseo.',
  },
  {
    codigo: 'BOLSA MANIJA',
    nombre: 'Bolsa de Manija 15 Kg',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa de manija de 15 kg, para cargas que no entran en la de 10. Fuelle lateral amplio y refuerzo en la manija.',
  },
  {
    codigo: 'BOLSA MANIJA DE 25',
    nombre: 'Bolsa de Manija 25 Kg',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'La bolsa de manija más resistente de la línea, de 25 kg, para mayoristas y distribuidores que despachan pedidos completos en una sola bolsa.',
  },

  // --- Bolsas · basura ------------------------------------------------------
  {
    codigo: 'BOLSA N 19 X 10',
    nombre: 'Bolsa Negra para Basura N° 19 Paquete x 10 Unidades',
    marca: null,
    unidad: 'Paquete Por 10 Unidades',
    categoria: 'bolsas',
    descripcion:
      'Bolsa negra calibre liviano, medida N° 19, para papeleras de oficina, baño y punto de venta. Paquete por 10 unidades.',
  },
  {
    codigo: 'BOLSA N 24 UNI',
    nombre: 'Bolsa Negra para Basura N° 24 Paquete x 6 Unidades',
    marca: null,
    unidad: 'Paquete Por 6 Unidades',
    categoria: 'bolsas',
    descripcion:
      'Bolsa negra medida N° 24 para caneca mediana de cocina u oficina. Paquete por 6 unidades, la presentación de reposición semanal.',
  },
  {
    codigo: 'BOLSA NEGRA Nº28',
    nombre: 'Bolsa Negra para Basura N° 28 Paquete x 5 Unidades',
    marca: null,
    unidad: 'Paquete Por 5 Unidades',
    categoria: 'bolsas',
    descripcion:
      'Bolsa negra medida N° 28 para caneca de cocina industrial y zonas comunes. Paquete por 5 unidades.',
  },
  {
    codigo: 'BOLSA VERDE',
    nombre: 'Bolsa Verde para Basura N° 28 Paquete x 5 Unidades',
    marca: null,
    unidad: 'Paquete Por 5 Unidades',
    categoria: 'bolsas',
    descripcion:
      'Bolsa verde medida N° 28 para separación de residuos aprovechables, según el código de colores de la Resolución 2184 de 2019. Paquete por 5 unidades.',
  },
  {
    codigo: 'BOLSA N 32 X 5',
    nombre: 'Bolsa Negra para Basura N° 32',
    marca: null,
    unidad: 'Unidad',
    categoria: 'bolsas',
    descripcion:
      'Bolsa negra medida N° 32 por unidad suelta, para reponer sin comprar paquete completo. Caneca grande de cocina, bodega y zonas comunes.',
  },
  {
    codigo: 'BOLSA N 32',
    nombre: 'Bolsa Negra para Basura N° 32 Paquete x 5 Unidades',
    marca: null,
    unidad: 'Paquete Por 5 Unidades',
    categoria: 'bolsas',
    descripcion:
      'Bolsa negra medida N° 32 en paquete por 5 unidades. La medida de caneca grande en restaurante, bodega y conjunto residencial.',
  },
  {
    codigo: 'BOLSA NEGRA',
    nombre: 'Bolsa Negra para Basura N° 39 Paquete x 3 Unidades',
    marca: null,
    unidad: 'Paquete Por 3 Unidades',
    categoria: 'bolsas',
    descripcion:
      'La medida más grande de la línea, N° 39, para caneca industrial y recolección de zonas comunes. Paquete por 3 unidades.',
  },

  // --- Bolsas · transparentes ----------------------------------------------
  {
    codigo: 'BOLSA T 4X18',
    nombre: 'Bolsa Transparente 4 x 8',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa transparente de 4 x 8, la más pequeña de la línea: tornillería, repuestos menudos, muestras y porciones de salsa.',
  },
  {
    codigo: 'BOLSA T 5X9',
    nombre: 'Bolsa Transparente 5 x 9',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa transparente de 5 x 9 para empaque de unidades sueltas y porcionado. Permite ver el contenido sin abrir, que es lo que ahorra tiempo en mostrador.',
  },
  {
    codigo: 'BOLSA T',
    nombre: 'Bolsa Transparente 6 x 11',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa transparente de 6 x 11 para empaque de producto pequeño, kits y porciones. Calibre liviano, sellado parejo.',
  },
  {
    codigo: 'BOLSA T 7X 12',
    nombre: 'Bolsa Transparente 7 x 12',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa transparente de 7 x 12, medida de uso general en empaque y porcionado de alimentos secos.',
  },
  {
    codigo: 'BOLSA 8X12',
    nombre: 'Bolsa Transparente 8 x 12',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa transparente de 8 x 12 para empaque de porciones medianas, panadería y armado de combos.',
  },
  {
    codigo: 'BOLSA T 9X14',
    nombre: 'Bolsa Transparente 9 x 14',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa transparente de 9 x 14 para empaque de producto mediano. Una de las medidas de mayor rotación en tienda y panadería.',
  },
  {
    codigo: 'BOLSA T 10X24',
    nombre: 'Bolsa Transparente 10 x 16',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa transparente de 10 x 16 para empaque de porciones grandes, granos y producto empacado al peso.',
  },
  {
    codigo: 'BOLSA T 14X20',
    nombre: 'Bolsa Transparente 14 x 20',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa transparente de 14 x 20 para empaque grande: pan, pasabocas por volumen y producto a granel.',
  },
  {
    codigo: 'BOLSA T 16 X24',
    nombre: 'Bolsa Transparente 16 x 24',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'La bolsa transparente más grande de la línea, 16 x 24, para empaque por volumen y consolidación de pedidos.',
  },

  // --- Bolsas · luminosas ---------------------------------------------------
  {
    codigo: 'LUMINOSA-17',
    nombre: 'Bolsa Luminosa N° 17',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa luminosa N° 17, de alta transparencia y brillo, para exhibir el producto empacado. La medida más pequeña de la serie.',
  },
  {
    codigo: 'LUMINOSA-19',
    nombre: 'Bolsa Luminosa N° 19',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa luminosa N° 19 para empaque que se exhibe: panadería, detal y producto armado en punto de venta.',
  },
  {
    codigo: 'LUMINOSA-21',
    nombre: 'Bolsa Luminosa N° 21',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa luminosa N° 21, medida intermedia de la serie, para empaque mediano con buena presentación en vitrina.',
  },
  {
    codigo: 'LUMINOSA-23',
    nombre: 'Bolsa Luminosa N° 23',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'Bolsa luminosa N° 23 para empaque grande que necesita verse: combos, canastas y producto de temporada.',
  },
  {
    codigo: 'LUMINOSA 25',
    nombre: 'Bolsa Luminosa N° 25',
    marca: null,
    unidad: 'Paquete',
    categoria: 'bolsas',
    descripcion:
      'La bolsa luminosa más grande de la serie, N° 25, para empaque de volumen con alta transparencia.',
  },

  // --- Vasos, copas y tapas · vasos plásticos -------------------------------
  {
    codigo: 'VASO 3.5',
    nombre: 'Vaso Wau 3.5 Onz Paquete x 50 Unidades',
    marca: 'Wau',
    unidad: 'Paquete Por 50 Unidades',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Vaso plástico de 3.5 onzas para tinto, degustación y dispensador de agua. Paquete por 50 unidades.',
  },
  {
    codigo: 'VASO 5 ONZ BLANCO VACAN',
    nombre: 'Vaso Vacan Blanco 5 Onz',
    marca: 'Vacan',
    unidad: 'Paquete',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Vaso plástico blanco de 5 onzas, la medida de tinto en oficina y punto de venta. Pared opaca que no deja ver el asiento del café.',
  },
  {
    codigo: 'VASO 7 VACAN',
    nombre: 'Vaso Vacan 7 Onz',
    marca: 'Vacan',
    unidad: 'Paquete',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Vaso plástico de 7 onzas para bebida fría y tinto grande. Es la referencia de mayor rotación de la línea de vasos.',
  },
  {
    codigo: 'VASO TAMI',
    nombre: 'Vaso Tami 7 Onz',
    marca: 'Tami',
    unidad: 'Paquete',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Vaso plástico Tami de 7 onzas para agua, jugo y tinto. Borde rolado que le da rigidez al tomar.',
  },
  {
    codigo: 'VASO 9 TAMI X 25 UNI',
    nombre: 'Vaso Tami 9 Onz Paquete x 25 Unidades',
    marca: 'Tami',
    unidad: 'Paquete Por 25 Unidades',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Vaso plástico Tami de 9 onzas en paquete por 25 unidades, para eventos y servicio de bebida fría.',
  },
  {
    codigo: 'VASO 9 ONZ',
    nombre: 'Vaso Vacan 9 Onz Paquete x 50 Unidades',
    marca: 'Vacan',
    unidad: 'Paquete Por 50 Unidades',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Vaso plástico de 9 onzas en paquete por 50 unidades. La medida estándar de gaseosa y jugo en almuerzo ejecutivo.',
  },
  {
    codigo: 'VASO 12 ONZ',
    nombre: 'Vaso Vacan 12 Onz Paquete x 50 Unidades',
    marca: 'Vacan',
    unidad: 'Paquete Por 50 Unidades',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Vaso plástico de 12 onzas para bebida fría grande, granizado y limonada. Paquete por 50 unidades; usa el domo cristal de 12 onzas como tapa.',
  },
  {
    codigo: 'VASO 14 VACAN',
    nombre: 'Vaso Vacan 14 Onz Paquete x 25 Unidades',
    marca: 'Vacan',
    unidad: 'Paquete Por 25 Unidades',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Vaso plástico de 14 onzas para bebida fría de tamaño grande. Paquete por 25 unidades.',
  },
  {
    codigo: 'VASO 16 X25 UNI',
    nombre: 'Vaso Vacan 16 Onz Paquete x 25 Unidades',
    marca: 'Vacan',
    unidad: 'Paquete Por 25 Unidades',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'El vaso plástico más grande de la línea, 16 onzas, para malteada, granizado y bebida para llevar. Paquete por 25 unidades.',
  },
  {
    codigo: 'VASO 9 DE CRISTAL',
    nombre: 'Vaso Cristal 9 Onz Paquete x 12 Unidades',
    marca: null,
    unidad: 'Paquete Por 12 Unidades',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Vaso cristal rígido de 9 onzas, de mejor presentación que el vaso corriente: eventos, catering y servicio de mesa. Paquete por 12 unidades.',
  },
  {
    codigo: 'VASO 12 CRISTAL',
    nombre: 'Vaso Cristal 12 Onz Paquete x 12 Unidades',
    marca: null,
    unidad: 'Paquete Por 12 Unidades',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Vaso cristal rígido de 12 onzas para evento y catering, donde la presentación importa. Paquete por 12 unidades.',
  },

  // --- Vasos, copas y tapas · cartón ----------------------------------------
  {
    codigo: 'VASO 4ONZ',
    nombre: 'Vaso de Cartón 4 Onz Paquete x 50 Unidades',
    marca: null,
    unidad: 'Paquete Por 50 Unidades',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Vaso de cartón de 4 onzas para tinto. Aísla el calor mejor que el plástico y es el empaque que piden las cafeterías que trabajan imagen propia.',
  },
  {
    codigo: 'VASO 5 ONZ',
    nombre: 'Vaso de Cartón 5 Onz',
    marca: null,
    unidad: 'Paquete',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Vaso de cartón de 5 onzas para bebida caliente. Pared recubierta que no transpira y aguanta el tinto sin ablandarse.',
  },
  {
    codigo: 'VASO 6 CARTON',
    nombre: 'Vaso de Cartón 7 Onz Paquete x 50 Unidades',
    marca: null,
    unidad: 'Paquete Por 50 Unidades',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Vaso de cartón de 7 onzas, la medida de café con leche y aromática. Paquete por 50 unidades.',
  },
  {
    codigo: 'VASO 9 DE CARTON',
    nombre: 'Vaso de Cartón 9 Onz Paquete x 50 Unidades',
    marca: null,
    unidad: 'Paquete Por 50 Unidades',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Vaso de cartón de 9 onzas para bebida caliente grande. Paquete por 50 unidades, para cafetería y servicio de desayuno.',
  },

  // --- Vasos, copas y tapas · copas y domos ---------------------------------
  {
    codigo: 'COPA DARNEL O,5',
    nombre: 'Copa Darnel 0.5 Onz',
    marca: 'Darnel',
    unidad: 'Paquete',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Copa Darnel de media onza para salsas y aderezos porcionados. La medida de ají y mayonesa en domicilio.',
  },
  {
    codigo: 'COPA DARNEL 1 ONZ',
    nombre: 'Copa Darnel 1 Onz Paquete x 100 Unidades',
    marca: 'Darnel',
    unidad: 'Paquete Por 100 Unidades',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Copa Darnel de una onza en paquete por 100 unidades, para salsas, postres pequeños y muestras.',
  },
  {
    codigo: 'COPA SOUFLE OPAL',
    nombre: 'Copa Soufflé Opal 1.5 Onz',
    marca: null,
    unidad: 'Paquete',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Copa soufflé de 1.5 onzas para salsas, acompañamientos y porcionado de cocina. Apilable, no ocupa espacio en la línea de armado.',
  },
  {
    codigo: 'VENECIANA5',
    nombre: 'Copa Veneciana 5 Onz con Tapa',
    marca: null,
    unidad: 'Paquete',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Copa veneciana de 5 onzas con tapa incluida, para postres, gelatinas y ensalada de frutas. La tapa sella para transporte en domicilio.',
  },
  {
    codigo: 'COPA CHAMPAÑERA X 20',
    nombre: 'Copa Champañera Paquete x 20 Unidades',
    marca: null,
    unidad: 'Paquete Por 20 Unidades',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Copa champañera desechable en paquete por 20 unidades, para brindis, eventos corporativos y fin de año.',
  },
  {
    codigo: 'DOMO CRISTAL VASO 12',
    nombre: 'Domo Cristal para Vaso 12 Onz Paquete x 50 Unidades',
    marca: null,
    unidad: 'Paquete Por 50 Unidades',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Domo cristal para vaso de 12 onzas, con perforación para pitillo. Paquete por 50 unidades: es la tapa del vaso de 12 onzas de esta misma línea.',
  },
  {
    codigo: 'DOMO CRISTAL',
    nombre: 'Domo Cristal para Vaso 12 Onz',
    marca: null,
    unidad: 'Unidad',
    categoria: 'vasos-copas-y-tapas',
    descripcion:
      'Domo cristal para vaso de 12 onzas por unidad suelta, para completar pedidos sin comprar paquete entero.',
  },

  // --- Platos ---------------------------------------------------------------
  {
    codigo: 'PLATO PANDO 12CM',
    nombre: 'Plato Pando 12 cm',
    marca: null,
    unidad: 'Paquete',
    categoria: 'platos',
    descripcion:
      'Plato pando de 12 cm, el más pequeño de la línea: pasabocas, postre y porciones de degustación.',
  },
  {
    codigo: 'PLATO PANDO 15.5CM',
    nombre: 'Plato Pando 15.5 cm',
    marca: null,
    unidad: 'Paquete',
    categoria: 'platos',
    descripcion:
      'Plato pando de 15.5 cm para entrada, postre y acompañamiento. Medida de alta rotación en eventos.',
  },
  {
    codigo: 'PLATO PANDO 18CM',
    nombre: 'Plato Pando 18 cm',
    marca: null,
    unidad: 'Paquete',
    categoria: 'platos',
    descripcion:
      'Plato pando de 18 cm, medida intermedia para plato fuerte liviano, comida rápida y servicio de buffet.',
  },
  {
    codigo: 'PLATO 20CM',
    nombre: 'Plato Pando 20 cm',
    marca: null,
    unidad: 'Paquete',
    categoria: 'platos',
    descripcion:
      'Plato pando de 20 cm para plato fuerte. Borde reforzado para que no se doble con el peso de la porción.',
  },
  {
    codigo: 'PLATO PANDO 23CM',
    nombre: 'Plato Pando 23 cm',
    marca: null,
    unidad: 'Paquete',
    categoria: 'platos',
    descripcion:
      'Plato pando de 23 cm para almuerzo completo y corrientazo. Una de las medidas más pedidas por restaurantes de menú del día.',
  },
  {
    codigo: 'PLATO PANDO DE 26 CM',
    nombre: 'Plato Pando 26 cm',
    marca: null,
    unidad: 'Paquete',
    categoria: 'platos',
    descripcion:
      'El plato pando más grande de la línea, 26 cm, para bandeja paisa, asados y porciones de alto volumen.',
  },
  {
    codigo: 'PLATO HONDO 12',
    nombre: 'Plato Hondo 12 Onz',
    marca: null,
    unidad: 'Paquete',
    categoria: 'platos',
    descripcion:
      'Plato hondo de 12 onzas para sopa, crema y ensalada. Pared alta que evita el derrame al transportar.',
  },
  {
    codigo: 'PLATO HONDO 16ONZ',
    nombre: 'Plato Hondo 16 Onz',
    marca: null,
    unidad: 'Paquete',
    categoria: 'platos',
    descripcion:
      'Plato hondo de 16 onzas para sopa y sancocho en servicio de menú del día. Medida de uso diario en restaurante.',
  },
  {
    codigo: 'PLATO HONDO 25 ONZ',
    nombre: 'Plato Hondo 25 Onz',
    marca: null,
    unidad: 'Paquete',
    categoria: 'platos',
    descripcion:
      'Plato hondo de 25 onzas, el de mayor capacidad: sancocho, ajiaco y porciones grandes para llevar.',
  },
  {
    codigo: 'PLATO NAVIDEÑO',
    nombre: 'Plato Navideño',
    marca: null,
    unidad: 'Paquete',
    categoria: 'platos',
    descripcion:
      'Plato desechable con diseño navideño para novenas, cenas de fin de año y eventos de temporada.',
  },

  // --- Contenedores y portacomidas · pacas ----------------------------------
  {
    codigo: 'C1 PACA X 500',
    nombre: 'Portacomidas C1 Paca x 500 Unidades',
    marca: null,
    unidad: 'Paca Por 500 Unidades',
    categoria: 'contenedores-y-portacomidas',
    descripcion:
      'Portacomidas referencia C1 en paca por 500 unidades. La presentación de abastecimiento para cocina oculta y operación de domicilios de alto volumen.',
  },
  {
    codigo: 'J1 PACA X 200',
    nombre: 'Portacomidas J1 Paca x 200 Unidades',
    marca: null,
    unidad: 'Paca Por 200 Unidades',
    categoria: 'contenedores-y-portacomidas',
    descripcion:
      'Portacomidas referencia J1 en paca por 200 unidades, de un compartimento, para almuerzo ejecutivo y domicilio.',
  },
  {
    codigo: 'J2 PACA X 200',
    nombre: 'Portacomidas J2 Paca x 200 Unidades',
    marca: null,
    unidad: 'Paca Por 200 Unidades',
    categoria: 'contenedores-y-portacomidas',
    descripcion:
      'Portacomidas referencia J2 en paca por 200 unidades, con división interna para separar el seco del jugoso.',
  },
  {
    codigo: 'P1 MEDIA PACA',
    nombre: 'Portacomidas P1 Paca x 200 Unidades',
    marca: null,
    unidad: 'Paca Por 200 Unidades',
    categoria: 'contenedores-y-portacomidas',
    descripcion:
      'Portacomidas referencia P1 en paca por 200 unidades, para servicio de menú del día y catering.',
  },
  {
    codigo: 'P3 PACA X 200 UNID',
    nombre: 'Portacomidas P3 Paca x 200 Unidades',
    marca: null,
    unidad: 'Paca Por 200 Unidades',
    categoria: 'contenedores-y-portacomidas',
    descripcion:
      'Portacomidas referencia P3 en paca por 200 unidades, de mayor capacidad, para porciones grandes y bandeja completa.',
  },
  {
    codigo: 'J1 BIO',
    nombre: 'Portacomidas Biodegradable J1 Paca x 200 Unidades',
    marca: null,
    unidad: 'Paca Por 200 Unidades',
    categoria: 'contenedores-y-portacomidas',
    descripcion:
      'Portacomidas J1 en material biodegradable, paca por 200 unidades. La opción para operaciones que ya tienen política de empaque sostenible o atienden marcas que la exigen.',
  },

  // --- Contenedores y portacomidas · espumados y transparentes --------------
  {
    codigo: 'CONTENEDOR DE 8',
    nombre: 'Contenedor Espumado 8 Onz',
    marca: null,
    unidad: 'Paquete',
    categoria: 'contenedores-y-portacomidas',
    descripcion:
      'Contenedor espumado de 8 onzas para sopas, cremas y porciones calientes. El espumado conserva la temperatura y no quema la mano.',
  },
  {
    codigo: 'CONTENEDOR 12 ONZ',
    nombre: 'Contenedor Espumado 12 Onz',
    marca: null,
    unidad: 'Paquete',
    categoria: 'contenedores-y-portacomidas',
    descripcion:
      'Contenedor espumado de 12 onzas para caldo, sopa y porciones calientes de domicilio.',
  },
  {
    codigo: 'CONTENEDOR 16',
    nombre: 'Contenedor Espumado 16 Onz con Tapa',
    marca: null,
    unidad: 'Paquete',
    categoria: 'contenedores-y-portacomidas',
    descripcion:
      'Contenedor espumado de 16 onzas con tapa incluida. Cierra a presión para transporte en moto sin derrame.',
  },
  {
    codigo: 'CONTE24',
    nombre: 'Contenedor Espumado 24 Onz con Tapa',
    marca: null,
    unidad: 'Paquete',
    categoria: 'contenedores-y-portacomidas',
    descripcion:
      'Contenedor espumado de 24 onzas con tapa, el de mayor capacidad de la línea: sancocho, ajiaco y porción familiar.',
  },
  {
    codigo: 'CONTENEDOR S',
    nombre: 'Contenedor Transparente Minipack S',
    marca: null,
    unidad: 'Paquete',
    categoria: 'contenedores-y-portacomidas',
    descripcion:
      'Contenedor transparente Minipack talla S con tapa integrada, para ensaladas, frutas y porciones frías que se exhiben en nevera.',
  },
  {
    codigo: 'MINIPACK M',
    nombre: 'Contenedor Transparente Minipack M',
    marca: null,
    unidad: 'Paquete',
    categoria: 'contenedores-y-portacomidas',
    descripcion:
      'Contenedor transparente Minipack talla M con tapa integrada. Deja ver el producto, que es lo que vende en vitrina refrigerada.',
  },
  {
    codigo: 'TRIANGULAR TAPA BAJA',
    nombre: 'Contenedor Triangular Tapa Baja Paquete x 20 Unidades',
    marca: null,
    unidad: 'Paquete Por 20 Unidades',
    categoria: 'contenedores-y-portacomidas',
    descripcion:
      'Contenedor triangular de tapa baja en paquete por 20 unidades, para sándwich y porciones armadas para exhibición.',
  },

  // --- Contenedores y portacomidas · cajas ----------------------------------
  {
    codigo: 'CAJA DE AREPA X 100',
    nombre: 'Caja para Arepa Paquete x 100 Unidades',
    marca: null,
    unidad: 'Paquete Por 100 Unidades',
    categoria: 'contenedores-y-portacomidas',
    descripcion:
      'Caja de cartón para arepa rellena, en paquete por 100 unidades. Cierre sin grapa y cartón que absorbe el vapor sin ablandarse.',
  },
  {
    codigo: 'CAJA DE HAMBURGUESA',
    nombre: 'Caja para Hamburguesa Paquete x 100 Unidades',
    marca: null,
    unidad: 'Paquete Por 100 Unidades',
    categoria: 'contenedores-y-portacomidas',
    descripcion:
      'Caja de cartón para hamburguesa, paquete por 100 unidades. Altura suficiente para que la tapa no aplaste el armado.',
  },
  {
    codigo: 'CAJA DE PORTAPERRO',
    nombre: 'Caja Portaperro',
    marca: null,
    unidad: 'Paquete',
    categoria: 'contenedores-y-portacomidas',
    descripcion:
      'Caja portaperro de cartón para perro caliente y choripán. Formato alargado que sostiene el pan sin que se vuelque.',
  },

  // --- Mesa y servicio ------------------------------------------------------
  {
    codigo: 'CUCHARA X 100 UNI',
    nombre: 'Cuchara Desechable Paquete x 100 Unidades',
    marca: null,
    unidad: 'Paquete Por 100 Unidades',
    categoria: 'mesa-y-servicio',
    descripcion:
      'Cuchara desechable en paquete por 100 unidades, calibre de uso diario en restaurante y domicilio.',
  },
  {
    codigo: 'TENEDOR X 100 GRANDE',
    nombre: 'Tenedor Desechable Grande Paquete x 100 Unidades',
    marca: null,
    unidad: 'Paquete Por 100 Unidades',
    categoria: 'mesa-y-servicio',
    descripcion:
      'Tenedor desechable tamaño grande, paquete por 100 unidades. Dientes reforzados para carne y comida de plato fuerte.',
  },
  {
    codigo: 'CUCHILLO X 100UNI',
    nombre: 'Cuchillo Desechable Paquete x 100 Unidades',
    marca: null,
    unidad: 'Paquete Por 100 Unidades',
    categoria: 'mesa-y-servicio',
    descripcion:
      'Cuchillo desechable en paquete por 100 unidades, con filo serrado para corte de carne y arepa.',
  },
  {
    codigo: 'CUCHARA DULCERA X100',
    nombre: 'Cuchara Dulcera Paquete x 100 Unidades',
    marca: null,
    unidad: 'Paquete Por 100 Unidades',
    categoria: 'mesa-y-servicio',
    descripcion:
      'Cuchara dulcera pequeña en paquete por 100 unidades, para postre, helado y degustación.',
  },
  {
    codigo: 'PITILLO',
    nombre: 'Pitillo Biodegradable Paquete x 100 Unidades',
    marca: null,
    unidad: 'Paquete Por 100 Unidades',
    categoria: 'mesa-y-servicio',
    descripcion:
      'Pitillo biodegradable en paquete por 100 unidades. Cumple con la salida del plástico de un solo uso que ya exigen varias cadenas y operadores.',
  },
  {
    codigo: 'MEZCLADOR MADERA',
    nombre: 'Mezclador de Madera Paquete x 500 Unidades',
    marca: null,
    unidad: 'Paquete Por 500 Unidades',
    categoria: 'mesa-y-servicio',
    descripcion:
      'Mezclador de madera para café, paquete por 500 unidades. Reemplaza el agitador plástico en cafeterías y estaciones de tinto en oficina.',
  },
  {
    codigo: 'PALILLOS EL SOL X 120',
    nombre: 'Palillos El Sol Caja x 120 Unidades',
    marca: 'El Sol',
    unidad: 'Caja Por 120 Unidades',
    categoria: 'mesa-y-servicio',
    descripcion:
      'Palillos de dientes El Sol en caja por 120 unidades, la presentación de mesa para restaurante y cafetería.',
  },
  {
    codigo: 'PALILLOS EL SOL',
    nombre: 'Palillos El Sol Caja x 500 Unidades',
    marca: 'El Sol',
    unidad: 'Caja Por 500 Unidades',
    categoria: 'mesa-y-servicio',
    descripcion:
      'Palillos de dientes El Sol en caja por 500 unidades, para reposición de volumen en operaciones con varias mesas.',
  },
  {
    codigo: 'PALILLOS EXTRALARGOS',
    nombre: 'Palillos Extralargos',
    marca: null,
    unidad: 'Paquete',
    categoria: 'mesa-y-servicio',
    descripcion:
      'Palillos extralargos para armar sándwich, pasabocas y picadas sin que se desarme la porción.',
  },
  {
    codigo: 'PALOS DE PINCHO',
    nombre: 'Palos de Pincho 25 cm',
    marca: null,
    unidad: 'Paquete',
    categoria: 'mesa-y-servicio',
    descripcion:
      'Palos de pincho de madera de 25 cm para chuzos, brochetas y asados. Punta afilada en un extremo.',
  },
  {
    codigo: 'AZUCAR TUBO',
    nombre: 'Azúcar en Tubo',
    marca: null,
    unidad: 'Paquete',
    categoria: 'mesa-y-servicio',
    descripcion:
      'Azúcar porcionada en tubo para acompañar el servicio de café. Evita el azucarero en mesa y controla el consumo por taza.',
  },

  // --- Papel y servilletas --------------------------------------------------
  {
    codigo: 'SERVILLETA RENDX300UNI',
    nombre: 'Servilleta Rendipel Paquete x 300 Unidades',
    marca: 'Rendipel',
    unidad: 'Paquete Por 300 Unidades',
    categoria: 'papel-y-servilletas',
    descripcion:
      'Servilleta Rendipel en paquete por 300 unidades, la referencia de mayor rotación para dispensador de mesa en restaurante y comida rápida.',
  },
  {
    codigo: 'TOALLA X 150',
    nombre: 'Toalla Absorbente Nube Paquete x 150 Unidades',
    marca: 'Nube',
    unidad: 'Paquete Por 150 Unidades',
    categoria: 'papel-y-servilletas',
    descripcion:
      'Toalla absorbente Nube en paquete por 150 unidades, para cocina y limpieza de superficies en zona de alimentos.',
  },
  {
    codigo: 'TOALLA PARA MANOS',
    nombre: 'Toalla para Manos Paquete x 150 Unidades',
    marca: null,
    unidad: 'Paquete Por 150 Unidades',
    categoria: 'papel-y-servilletas',
    descripcion:
      'Toalla de papel para secado de manos, paquete por 150 unidades. Para dispensador de baño en oficina, restaurante y local comercial.',
  },
  {
    codigo: 'PAPEL HIGIENICO ELITE',
    nombre: 'Papel Higiénico Elite',
    marca: 'Elite',
    unidad: 'Paquete',
    categoria: 'papel-y-servilletas',
    descripcion: 'Papel higiénico Elite para baño de hogar, oficina y local comercial.',
  },
  {
    codigo: 'PAPEL HIGIENICO IND',
    nombre: 'Papel Higiénico Institucional',
    marca: null,
    unidad: 'Rollo',
    categoria: 'papel-y-servilletas',
    descripcion:
      'Papel higiénico institucional en rollo grande, para dispensador de baño público. Rinde más por rollo y baja la frecuencia de reposición.',
  },
  {
    codigo: 'PAPEL PARAFINADO',
    nombre: 'Papel Parafinado 30 x 30 cm Paquete x 100 Unidades',
    marca: null,
    unidad: 'Paquete Por 100 Unidades',
    categoria: 'papel-y-servilletas',
    descripcion:
      'Papel parafinado en hojas de 30 x 30 cm, paquete por 100 unidades. Antigrasa, para forrar canasta, envolver hamburguesa y separar porciones.',
  },
  {
    codigo: 'PAPEL PARAFINADO 50',
    nombre: 'Papel Parafinado Rollo x 50 m',
    marca: null,
    unidad: 'Rollo',
    categoria: 'papel-y-servilletas',
    descripcion:
      'Papel parafinado en rollo de 50 metros, para cortar a la medida del empaque. Antigrasa y apto para contacto con alimentos.',
  },

  // --- Aluminio y vinipel ---------------------------------------------------
  {
    codigo: 'PAPEL ALUMINIO X 16',
    nombre: 'Papel Aluminio Rollo x 16 m',
    marca: null,
    unidad: 'Rollo',
    categoria: 'aluminio-y-vinipel',
    descripcion:
      'Papel aluminio en rollo de 16 metros, la presentación de cocina pequeña: envolver, hornear y conservar.',
  },
  {
    codigo: 'PAPEL ALUMINIO X100',
    nombre: 'Papel Aluminio Rollo x 100 m',
    marca: null,
    unidad: 'Rollo',
    categoria: 'aluminio-y-vinipel',
    descripcion:
      'Papel aluminio en rollo institucional de 100 metros, para cocina de alto volumen. Menos cambios de rollo en plena operación.',
  },
  {
    codigo: 'MOLDE ALUMINIO X 20',
    nombre: 'Molde de Aluminio N° 16 Paquete x 20 Unidades',
    marca: null,
    unidad: 'Paquete Por 20 Unidades',
    categoria: 'aluminio-y-vinipel',
    descripcion:
      'Molde de aluminio N° 16 en paquete por 20 unidades, para hornear, transportar y servir sin trasvasar.',
  },
  {
    codigo: 'MOLDE ALUMINIO X20',
    nombre: 'Molde de Aluminio N° 24 Paquete x 20 Unidades',
    marca: null,
    unidad: 'Paquete Por 20 Unidades',
    categoria: 'aluminio-y-vinipel',
    descripcion:
      'Molde de aluminio N° 24 en paquete por 20 unidades, de mayor capacidad, para horneado y catering.',
  },
  {
    codigo: 'VINIPEL X 100 Mtr',
    nombre: 'Vinipel Rollo x 100 m',
    marca: null,
    unidad: 'Rollo',
    categoria: 'aluminio-y-vinipel',
    descripcion:
      'Vinipel de cocina en rollo de 100 metros, para cubrir bandejas y conservar porciones en nevera.',
  },
  {
    codigo: 'VINIPEL X 200MTR',
    nombre: 'Vinipel Rollo x 200 m',
    marca: null,
    unidad: 'Rollo',
    categoria: 'aluminio-y-vinipel',
    descripcion:
      'Vinipel de cocina en rollo de 200 metros, para operación mediana que no quiere cambiar rollo a diario.',
  },
  {
    codigo: 'VINIPEL PEQUEÑO 500M',
    nombre: 'Vinipel Pequeño Rollo x 500 m',
    marca: null,
    unidad: 'Rollo',
    categoria: 'aluminio-y-vinipel',
    descripcion:
      'Vinipel en rollo angosto de 500 metros, para porcionado y cubrimiento de recipientes pequeños.',
  },
  {
    codigo: 'VINIPEL X 500 MT',
    nombre: 'Vinipel Grande Rollo x 500 m',
    marca: null,
    unidad: 'Rollo',
    categoria: 'aluminio-y-vinipel',
    descripcion:
      'Vinipel en rollo ancho de 500 metros, la presentación institucional para cocina industrial y sala de proceso.',
  },
  {
    codigo: 'STRESS X 500 MTR',
    nombre: 'Film Stretch Rollo x 500 m',
    marca: null,
    unidad: 'Rollo',
    categoria: 'aluminio-y-vinipel',
    descripcion:
      'Film stretch en rollo de 500 metros para asegurar carga sobre estiba. Se estira y se pega sobre sí mismo, así que la paca llega al cliente como salió de bodega.',
  },

  // --- Protección e higiene -------------------------------------------------
  {
    codigo: 'GUANTE MANIPULACIÓN',
    nombre: 'Guante de Manipulación de Alimentos',
    marca: null,
    unidad: 'Paquete',
    categoria: 'proteccion-e-higiene',
    descripcion:
      'Guante desechable para manipulación de alimentos, de calce holgado y cambio rápido entre tareas. Lo exige la norma sanitaria en todo punto de preparación.',
  },
  {
    codigo: 'GUANTES DE NITRILO',
    nombre: 'Guantes de Nitrilo M/L',
    marca: null,
    unidad: 'Paquete',
    categoria: 'proteccion-e-higiene',
    descripcion:
      'Guantes de nitrilo en tallas M y L, sin látex. Mejor agarre y resistencia a la perforación que el guante de polietileno.',
  },
  {
    codigo: 'GUANTES DE NITRILO C',
    nombre: 'Guantes de Nitrilo Caja',
    marca: null,
    unidad: 'Caja',
    categoria: 'proteccion-e-higiene',
    descripcion:
      'Guantes de nitrilo por caja, para dotación de cocina, laboratorio y servicios generales. La presentación de reposición para operaciones con turnos.',
  },
  {
    codigo: 'GUANTE RINO',
    nombre: 'Guante Rino HD Caña Larga',
    marca: 'Rino',
    unidad: 'Unidad',
    categoria: 'proteccion-e-higiene',
    descripcion:
      'Guante Rino de alta resistencia con caña larga, para lavado, aseo profundo y manejo de químicos. La caña protege el antebrazo donde el guante corto no llega.',
  },
  {
    codigo: 'TAPABOCAS CAJA',
    nombre: 'Tapabocas Azul Caja x 50 Unidades',
    marca: null,
    unidad: 'Caja Por 50 Unidades',
    categoria: 'proteccion-e-higiene',
    descripcion:
      'Tapabocas desechable azul en caja por 50 unidades, para dotación de cocina, servicio y atención al público.',
  },
  {
    codigo: 'CAJA TAPABOCAS NEGRO',
    nombre: 'Tapabocas Negro Caja x 50 Unidades',
    marca: null,
    unidad: 'Caja Por 50 Unidades',
    categoria: 'proteccion-e-higiene',
    descripcion:
      'Tapabocas desechable negro en caja por 50 unidades. El color oscuro se nota menos sucio en turnos largos de cocina.',
  },
  {
    codigo: 'GORRO ORUGA',
    nombre: 'Gorro Oruga Blanco/Negro',
    marca: null,
    unidad: 'Paquete',
    categoria: 'proteccion-e-higiene',
    descripcion:
      'Gorro tipo oruga en blanco y negro para manipulación de alimentos. Recoge el cabello completo, que es lo que revisa la visita sanitaria.',
  },
]
