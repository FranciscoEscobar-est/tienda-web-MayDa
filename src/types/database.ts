export interface Categoria {
  id: string;
  nombre: string;
  orden: number;
  created_at: string;
}

export interface Producto {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen_url: string | null;
  categoria_id: string | null;
  disponible: boolean;
  created_at: string;
}

export interface ProductoConCategoria extends Producto {
  categoria?: Pick<Categoria, "id" | "nombre"> | null;
}

export interface CartItem {
  id: string;
  nombre: string;
  precio: number;
  imagen_url: string | null;
  cantidad: number;
}

export type DeliveryMethod = "retiro" | "envio";
export type PaymentMethod = "efectivo" | "transferencia";

export interface OrderFormData {
  nombre: string;
  modalidad: DeliveryMethod;
  direccion: string;
  metodoPago: PaymentMethod;
  notas: string;
}
