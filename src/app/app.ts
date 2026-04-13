// Importaciones necesarias desde de Angular
import { Component, signal } from '@angular/core'; // signal para estado reactivo fino
import { RouterOutlet } from '@angular/router'; // (no usado directamente aquí, pero común en apps con rutas)
import { FormsModule } from '@angular/forms'; // Para usar [(ngModel)] en los inputs
// Módulos de Angular Material para dar estilo a los componentes visuales
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { computed } from '@angular/core'; // computed para crear señales derivadas
import { CommonModule } from '@angular/common'; // Directivas básicas como ngIf, ngFor, ngClass (en HTML)
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';

// Decorador que define este archivo como un componente Angular
@Component({
  selector: 'app-root', // Etiqueta HTML que representa a este componente (se usa en index.html)
  standalone: true, // Componente autónomo, no necesita ser declarado en un NgModule
  imports: [ // Lista de módulos y componentes que este componente necesita para funcionar
    MatCardModule,       // Para las tarjetas (mat-card)
    MatCheckboxModule,   // Para el checkbox (mat-checkbox)
    CommonModule,        // Para *ngIf, *ngFor, [ngClass], etc. (en la plantilla)
    FormsModule,         // Habilita [(ngModel)]
    MatFormFieldModule,  // Contenedor de campos de formulario con estilo Material
    MatInputModule,      // Inputs estilizados
    MatButtonModule,     // Botones estilizados
    MatSelectModule      // Select desplegable (mat-select)
  ],
  templateUrl: './app.html', // Archivo con la plantilla HTML que acabamos de comentar
  styleUrl: './app.scss' // Archivo de estilos (SCSS) asociado
})

// Clase del componente principal
export class App {
  // Señal simple que contiene el título (no se usa en el HTML actual, pero está disponible)
  protected readonly title = signal('gestor-actividades');

  // VARIABLES LIGADAS AL FORMULARIO
  // Estas propiedades están enlazadas con [(ngModel)] en los campos del formulario
  nombre = '';      // Almacena el nombre de la actividad mientras se escribe
  materia = '';     // Almacena la materia
  fecha = '';       // Almacena la fecha (en formato string desde el input date)
  prioridad = '';   // Almacena el valor seleccionado ('alta', 'media', 'baja')
  estado = '';      // No se utiliza en la plantilla actual, pero podría ser para un futuro campo

  // ESTADO REACTIVO PRINCIPAL
  // Señal que contiene el arreglo de todas las actividades. 
  // Cada actividad es un objeto con {nombre, materia, fecha, prioridad, completada}
  actividades = signal<any[]>([]);

  // FUNCIÓN PARA AGREGAR UNA NUEVA ACTIVIDAD
  agregar() {
    // Validación básica: si falta algún campo requerido, no se hace nada (se sale de la función)
    if (!this.nombre || !this.materia || !this.fecha || !this.prioridad) return;

    // Se construye el objeto de la nueva actividad con los valores actuales del formulario
    const nueva = {
      nombre: this.nombre,
      materia: this.materia,
      fecha: this.fecha,
      prioridad: this.prioridad,
      completada: false // Por defecto, una actividad nueva no está completada
    };

    // Se actualiza la señal 'actividades' agregando la nueva actividad al inicio del arreglo
    // (la más reciente aparece primero)
    this.actividades.update(lista => [nueva, ...lista]);

    // Se limpian los campos del formulario para dejarlo listo para el siguiente registro
    this.nombre = '';
    this.materia = '';
    this.fecha = '';
    this.prioridad = '';
  }

  // FUNCIÓN PARA MARCAR/DESMARCAR COMO COMPLETADA
  // Recibe la actividad sobre la cual hago clic en el checkbox
  toggle(act: any) {
    // Se actualiza la señal 'actividades'
    // Si la actividad es la misma que recibimos, se cambia su propiedad 'completada'
    // (se crea una copia del objeto con el valor invertido). Si no, se deja igual.
    this.actividades.update(lista =>
      lista.map(a =>
        a === act ? { ...a, completada: !a.completada } : a
      )
    );
  }

  // SEÑALES COMPUTADAS (ESTADÍSTICAS)
  // Se actualizan automáticamente cada vez que la señal 'actividades' cambia

  // Número total de actividades (longitud del arreglo)
  total = computed(() => this.actividades().length);

  // Número de actividades pendientes (aquellas con completada === false)
  pendientes = computed(() =>
    this.actividades().filter(a => !a.completada).length
  );

  // Número de actividades completadas (aquellas con completada === true)
  completadas = computed(() =>
    this.actividades().filter(a => a.completada).length
  );

  // SEÑAL PARA EL FILTRO ACTIVO
  // Puede tener uno de tres valores: 'todas', 'pendientes' o 'completadas'
  // Por defecto muestra todas.
  filtro = signal<'todas' | 'pendientes' | 'completadas'>('todas');

  // SEÑAL COMPUTADA PARA LA LISTA FILTRADA
  // Esta señal depende tanto de 'actividades' como de 'filtro'.
  // Retorna el subconjunto de actividades según el filtro seleccionado.
  actividadesFiltradas = computed(() => {
    const tipo = this.filtro();        // Valor actual del filtro
    const lista = this.actividades();  // Arreglo actual de todas las actividades

    if (tipo === 'pendientes') {
      // Si el filtro es 'pendientes', devuelve solo las no completadas
      return lista.filter(a => !a.completada);
    }

    if (tipo === 'completadas') {
      // Si el filtro es 'completadas', devuelve solo las completadas
      return lista.filter(a => a.completada);
    }

    // Si no es ninguna de las anteriores (es decir, 'todas'), devuelve la lista completa
    return lista;
  });

  // FUNCIÓN PARA ELIMINAR UNA ACTIVIDAD 
  eliminar(act: any) {
    // Actualiza la señal 'actividades' filtrando el arreglo para quitar la actividad que coincide
    this.actividades.update(lista =>
      lista.filter(a => a !== act)
    );
  }

}