import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';


// =========== 1) TIPOS E INTERFACES ===========
/*
  TODO: Define aquí tus tipos e interfaces (sin 'any'):

  export type Rol = OPCIONES;

  export interface Usuario {
  }

  export interface Producto{
  }

  // Para la compra:
  // export interface ItemRecibo { }
  // export interface Recibo { }
*/
export type Rol = 'cliente' | 'administrador';

export interface Usuario{
  nombre: string;
  edad: number;
  email: string;
  activo: boolean;
  rol: Rol;
}

export interface ProductoPrincipal {
  nombre: string;
  precio: number;
  categoria: string;
  stock: number;
  descuento: number;
}

export interface ItemRecibo{
  nombre: string;
  precioUnitario: number;
  cantidad: number;
  subtotal: number;
  categoria?: string;
  descuentoAplicado: number;
}

export interface Recibo{
  usuario: {
    nombre: string;
    email: string;
    rol: Rol;
  }
  items: ItemRecibo[];
  total: number;
  agotados: string[];
  fecha?: Date;
  idRecibo?: string;
}


// =========== 2) CLASE PRODUCTO ===========
  /* implements Producto */
  // TODO: declara las propiedades requeridas por Producto

  // TODO: constructor({ ... }: Producto) { ... }

  // TODO: método flecha → calcularPrecioFinal = (): number => { ... }
  // Requisito: precio con descuento, redondeado a 2 decimales.

  // TODO: método → actualizarStock(cantidad: number): number
  // Requisito: descontar stock (sin negativos) y retornar el stock restante.

export class Producto implements ProductoPrincipal{
  nombre: string;
  precio: number;
  categoria: string;
  stock: number;
  descuento: number;

  constructor({nombre, precio, categoria, stock, descuento}: ProductoPrincipal){
    this.nombre = nombre;
    this.precio= precio;
    this.categoria = categoria;
    this.stock= stock;
    this.descuento = descuento;
  }

  calcularPrecioFinal = (): number => {
    return Number((this.precio * (1 - this.descuento / 100)).toFixed(2));
  };

  actualizarStock(cantidad: number): number {
    const nuevoStock = Math.max(0, this.stock - cantidad);
    this.stock = nuevoStock;
    return nuevoStock;
  }
}




// =========== 3) FUNCIONES PRINCIPALES ===========
export const crearUsuario = (nombre: string, edad: number, email: string, rol: Rol, activo?: boolean) : Usuario => {
  // TODO:
  // - Validar edad > 0 y email (validación simple).
  // - Si 'activo' es undefined → Math.random() < 0.8
  // - Retornar objeto Usuario
  if (edad > 0 && /^[\w.-]+@[\w.-]+\.[a-zA-Z]{2,6}$/.test(email)){
    console.log("Validacion Existosa")
  }
  if (activo === undefined) {
    activo = Math.random() < 0.8;
  }

  //const estadoActivo = Activo !== undefined ? Activo: Math.random() < 0.8;

  return {nombre, edad, email, activo, rol};
};

export const crearProducto = (nombre: string, precio: number, categoria: string, stock: number, descuento?: number) : Producto => {
  // TODO:
  // - Validar precio >= 0 y stock >= 0
  // - Si 'descuento' es undefined → entero aleatorio en [0..20]
  // - Retornar instancia: new Producto({ ... })
  if (precio >= 0 && stock >= 0){
    console.log("Validando Compra") 
  }else{throw new Error("Ningun valor puede ser negativo")};
  
  const SiDescuento = descuento !== undefined ? descuento: Math.floor(Math.random() * 21); 
  // const SiDescuento = descuento !== undefined ? undefined: Math.random() <= 20;
  
  return new Producto ({nombre, precio, categoria, stock, descuento: SiDescuento});
};

export const resumenUsuarioYProductos = (usuario: Usuario, productos: Producto[]): string => {
  // TODO:
  // - Usar template literals
  // - Incluir: nombre/email/rol del usuario
  // - Listar productos con su precio final
  const listado = productos
    .map(product => {
      const precioFinal = product.precio - (product.precio * product.descuento) / 100;
      return `- ${product.nombre} → $${precioFinal.toFixed(2)}`;
    }).join("\n");
  
  return `
    Resumen de Usuario:
    Nombre: ${usuario.nombre}
    Email: ${usuario.email}
    Rol: ${usuario.rol}

    Productos:
    ${listado}
      `.trim();       
};


// =========== 4) PROMESA: SIMULAR COMPRA ===========
export const simularCompra = async (usuario: Usuario, productos: Producto[]): Promise<Recibo> => {
  // TODO (función flecha asíncrona):
  // - Esperar ~2000 ms (usa setTimeout envuelto en Promesa)
  // - Si usuario.activo === false → lanzar Error (reject)
  // - Intentar comprar 1 unidad por producto:
  //     * Si stock > 0: actualizarStock(1), calcular precio final, armar ItemRecibo
  //     * Si stock === 0: agregar a 'agotados'
  // - Usar desestructuración donde aporte claridad
  // - Retornar { usuario: { nombre, email, rol }, items, total, agotados }
  await new Promise(resolve => setTimeout(resolve, 2000));

  if (!usuario.activo){
    throw new Error("El usuario no se encuentra activo para realizar la compra")
  }
  const items: ItemRecibo[] = [];
  const agotados: string[] = [];
  let total = 0;
  for (const product of productos){
    if (product.stock > 0){
      product.actualizarStock(1);
      const precioFinal = product.calcularPrecioFinal();

      const item: ItemRecibo = {
        nombre: product.nombre,
        precioUnitario: product.precio, // precio sin descuento
        cantidad: 1,
        subtotal: precioFinal,    
        categoria: product.categoria,
        descuentoAplicado: product.descuento
      };
      items.push(item);
      total += precioFinal;
    } else {
      agotados.push(product.nombre);
    }
  }
  return {
    usuario: {
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol
    },
    items,
    total: Number(total.toFixed(2)),
    agotados,
    fecha: new Date(),
  };
};


// =========== 5) EXTENSIONES ===========
export const filtrarProductosPorCategoria = (productos: Producto[], categoria: string): Producto[] => {
  // TODO: retornar productos cuya categoria coincida
  return productos.filter(product => product.categoria === categoria);
};

export const ordenarProductosPorPrecio = (productos: Producto[], ascendente: boolean = true): Producto[] => {
  // TODO:
  // - Retornar NUEVO arreglo (no mutar el original)
  // - Ordenar por producto.calcularPrecioFinal() (ascendente por defecto)
  return [...productos].sort((a, b) => {
    const precioA = a.calcularPrecioFinal();
    const precioB = b.calcularPrecioFinal();
    return ascendente ? precioA - precioB : precioB - precioA;
  });
};

export const calcularValorInventario = (productos: Producto[]): number => {
  // TODO:
  // - ∑ (precioFinal * stock), redondeado a 2 decimales
  const total = productos.reduce((acumulado, product) => {
    return acumulado + product.calcularPrecioFinal() * product.stock;
  }, 0);
  return Number(total.toFixed(2));
};


// =========== 6) EJEMPLO ESPERADO (opcional para pruebas locales) ===========

const usuario1 = crearUsuario("Ana", 28, "ana@example.com", "cliente");
const producto1 = crearProducto("Laptop", 1200, "Electrónica", 5, 10);
const producto2 = crearProducto("Mouse", 25, "Accesorios", 0);

console.log(`Usuario: ${usuario1.nombre}, Email: ${usuario1.email}`);
console.log(`Producto: ${producto1.nombre}, Precio Final: ${producto1.calcularPrecioFinal()}`);

simularCompra(usuario1, [producto1, producto2])
  .then(console.log)
  .catch(console.error);