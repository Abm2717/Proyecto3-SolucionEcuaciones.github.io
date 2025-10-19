<script setup>
import { ref, watch, computed } from 'vue'
import { gauss, gaussJordan, gaussSeidel } from './Metodos.js'

const tamanoMatrizInput = ref('')
const metodoSeleccionado = ref('ninguno')
const mostrarAlerta = ref(false)
const msjAlerta = ref('')
const resultados = ref(null)

const matriz = ref([])
const vectorB = ref([])

const iteracionesMax = ref(100)
const tolerancia = ref(0.0001)

const opcionesMetodos = [
  { value: 'ninguno', label: 'Selecciona metodo' },
  { value: 'gauss', label: 'Eliminacion de Gauss' },
  { value: 'gaussJordan', label: 'Gauss-Jordan' },
  { value: 'gaussSeidel', label: 'Gauss-Seidel' }
]

const nombresVariables = computed(() => {
  const n = parseInt(tamanoMatrizInput.value)
  if (isNaN(n) || n <= 0) return []
  const nombres = ['x', 'y', 'z', 'w']
  if (n <= 4) return nombres.slice(0, n)
  return Array.from({length: n}, (_, i) => `x${i + 1}`)
})

watch(tamanoMatrizInput, (nuevoTamano) => {
  const n = parseInt(nuevoTamano)
  if (isNaN(n) || n <= 0) {
    matriz.value = []
    vectorB.value = []
    return
  }
  
  if (n > 120) {
    msjAlerta.value = 'El tamaño maximo permitido es 120x120'
    mostrarAlerta.value = true
    tamanoMatrizInput.value = ''
    return
  }
  
  matriz.value = Array(n).fill(null).map(() => Array(n).fill(''))
  vectorB.value = Array(n).fill('')
  resultados.value = null
})

watch(metodoSeleccionado, () => {
  resultados.value = null
})

function bloquearTeclas(event) {
  if(["e", "E"].includes(event.key)) {
    event.preventDefault()
    return
  }
}

function validarInputs() {
  const n = parseInt(tamanoMatrizInput.value)
  if (isNaN(n) || n <= 0) {
    return false
  }
  
  if (metodoSeleccionado.value === 'ninguno') {
    return false
  }
  
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (matriz.value[i][j] === '' || matriz.value[i][j] === null) {
        return false
      }
    }
    if (vectorB.value[i] === '' || vectorB.value[i] === null) {
      return false
    }
  }
  
  return true
}

function cerrarAlerta() {
  mostrarAlerta.value = false
}

function resolverSistema() {
  mostrarAlerta.value = false
  
  if (!validarInputs()) {
    msjAlerta.value = 'Llena todos los campos de la matriz y selecciona un metodo.'
    mostrarAlerta.value = true
    return
  }
  
  const n = parseInt(tamanoMatrizInput.value)
  
  const matrizAumentada = matriz.value.map((fila, i) => {
    const filaNum = fila.map(val => parseFloat(val))
    filaNum.push(parseFloat(vectorB.value[i]))
    return filaNum
  })
  
  try {
    let solucion
    const metodosLabels = {
      gauss: 'Eliminacion de Gauss',
      gaussJordan: 'Gauss-Jordan',
      gaussSeidel: 'Gauss-Seidel'
    }

    const matrizCopia = matrizAumentada.map(fila => [...fila])
    
    switch(metodoSeleccionado.value) {
      case 'gauss':
        solucion = gauss(matrizCopia)
        resultados.value = {
          solucion: solucion.map(val => parseFloat(val.toFixed(6))),
          metodo: metodosLabels[metodoSeleccionado.value],
          tamano: n,
          variables: nombresVariables.value,
          tipo: 'directo'
        }
        break
      case 'gaussJordan':
        solucion = gaussJordan(matrizCopia)
        resultados.value = {
          solucion: solucion.map(val => parseFloat(val.toFixed(6))),
          metodo: metodosLabels[metodoSeleccionado.value],
          tamano: n,
          variables: nombresVariables.value,
          tipo: 'directo'
        }
        break
      case 'gaussSeidel':
        const x = new Array(n)
        const resultado = gaussSeidel(matrizCopia, x, n, parseFloat(tolerancia.value))
        
        let tablaDatos
        if (resultado.iteraciones && resultado.iteraciones.length > 0) {
          tablaDatos = resultado.iteraciones.map(iter => {
            const fila = {}
            for (let j = 0; j < n; j++) {
              fila[`x${j + 1}`] = iter.x[j] ? parseFloat(iter.x[j].toFixed(4)) : 0
              fila[`e${j + 1}`] = iter.ea[j] ? parseFloat(iter.ea[j].toFixed(6)) : 0
            }
            return fila
          })
        } else {
          tablaDatos = generarTablaIteraciones(resultado.x, resultado.ea, n, nombresVariables.value)
        }
        
        resultados.value = {
          solucion: resultado.x.map(val => parseFloat(val.toFixed(6))),
          errores: resultado.ea.map(val => parseFloat(val.toFixed(6))),
          metodo: metodosLabels[metodoSeleccionado.value],
          tamano: n,
          variables: nombresVariables.value,
          tipo: 'iterativo',
          tablaDatos: tablaDatos
        }
        break
      default:
        throw new Error('No se encontro metodo')
    }
  } catch (error) {
    msjAlerta.value = 'Error al resolver el sistema: ' + error.message
    mostrarAlerta.value = true
  }
}

function generarTablaIteraciones(solucion, errores, n, variables) {
  const datos = []

  for (let i = 0; i < n; i++) {
    const fila = {
      variable: variables[i]
    }
    
    for (let j = 0; j < n; j++) {
      fila[`x${j + 1}`] = solucion[j] ? parseFloat(solucion[j].toFixed(4)) : 0
    }
    
    for (let j = 0; j < n; j++) {
      fila[`e${j + 1}`] = errores[j] ? parseFloat(errores[j].toFixed(4)) : 0
    }
    
    datos.push(fila)
  }
  
  return datos
}

function limpiarMatriz() {
  const n = parseInt(tamanoMatrizInput.value)
  if (isNaN(n) || n <= 0) return
  
  matriz.value = Array(n).fill(null).map(() => Array(n).fill(''))
  vectorB.value = Array(n).fill('')
  resultados.value = null
}

function cargarEjemploGaussSeidel() {
  const n = 25
  tamanoMatrizInput.value = n.toString()
  
  const matrizEjemplo = Array(n).fill(null).map(() => Array(n).fill(0))
  const vectorEjemplo = Array(n).fill(0)
  
  //No se bien como pero jala
  for (let i = 0; i < n; i++) {
    let suma = 0
    for (let j = 0; j < n; j++) {
      if (i !== j) {
        const valor = ((i + j) % 10) * 0.15 - 0.75
        matrizEjemplo[i][j] = valor
        suma += Math.abs(matrizEjemplo[i][j])
      }
    }
    matrizEjemplo[i][i] = suma + 2 + ((i % 5) + 1) * 0.8
    vectorEjemplo[i] = (i + 1) * 5 - 50 
  }
  
  matriz.value = matrizEjemplo
  vectorB.value = vectorEjemplo
  resultados.value = null
  
}
</script>

<template>
  <div class="container">
    <h1>Resolver Sistemas de Ecuaciones Lineales</h1>
    <p>Selecciona el tamaño del sistema, ingresa los coeficientes y elige el metodo de resolucion.</p>
    
    <div v-if="mostrarAlerta" class="alerta">
      <div class="alerta-contenido">
        <span class="icono-alerta">⚠️</span>
        <span class="mensaje-alerta">{{ msjAlerta }}</span>
        <button class="boton-cerrar" @click="cerrarAlerta">×</button>
      </div>
    </div>

    <div class="selectores">
      <label class="selector-tamano">
        Tamaño del sistema (n x n)
        <input 
          v-model="tamanoMatrizInput" 
          type="number" 
          min="1"
          max="100"
          placeholder="Ej: 3, 4, 50"
          class="input-parametro"
          @keydown="bloquearTeclas"
        />
        <small v-if="tamanoMatrizInput" class="info-tamano">Matriz {{ tamanoMatrizInput }}x{{ tamanoMatrizInput }}</small>
      </label>
      
      <label class="selector-metodo">
        Metodo numerico
        <select v-model="metodoSeleccionado" class="select-opcion">
          <option v-for="opcion in opcionesMetodos" :key="opcion.value" :value="opcion.value">
            {{ opcion.label }}
          </option>
        </select>
      </label>

      <label v-if="metodoSeleccionado === 'gaussSeidel'" class="selector-parametro">
        Error maximo
        <input 
          v-model.number="tolerancia" 
          type="number" 
          step="0.00001"
          min="0"
          placeholder="Ej: 0.0001"
          class="input-parametro"
          @keydown="bloquearTeclas"
        />
      </label>

      <button v
        v-if="metodoSeleccionado === 'gaussSeidel'" 
        @click="cargarEjemploGaussSeidel" 
        class="boton-ejemplo"
      >
       Cargar Ejemplo 25x25
      </button>
    </div>

    <div v-if="tamanoMatrizInput && matriz.length > 0" class="seccion-matriz">
      <div class="matriz-header">
        <h3>Matriz de Coeficientes y Terminos Independientes</h3>
        <button @click="limpiarMatriz" class="boton-limpiar">
          Limpiar Matriz
        </button>
      </div>
      
      <div class="matriz-container">
        <div class="ecuaciones-wrapper">
          <div class="ecuaciones-lista">
            <div v-for="(fila, i) in matriz" :key="'ecuacion-' + i" class="ecuacion-fila">
              <template v-for="(coef, j) in fila" :key="'coef-' + i + '-' + j">
                <input
                  type="number"
                  v-model.number="matriz[i][j]"
                  @keydown="bloquearTeclas"
                  step="0.01"
                  class="input-coef"
                />
                <span class="variable-label">{{ nombresVariables[j] }}</span>
                <span v-if="j < fila.length - 1" class="operador">+</span>
              </template>
              <span class="igual-label">=</span>
              <input
                type="number"
                v-model.number="vectorB[i]"
                @keydown="bloquearTeclas"
                step="0.01"
                class="input-resultado"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="tamanoMatrizInput && matriz.length > 0" class="botones-accion">
      <button @click="resolverSistema" class="boton-principal">
        Resolver Sistema
      </button>
    </div>

    <!-- Puro resultado -->
    <div v-if="resultados && resultados.tipo === 'directo'" class="resultados-wrapper">
      <div class="resultados-header">
        <h2>Solucion del Sistema</h2>
        <div class="metodo-usado">
          <span class="metodo-badge">{{ resultados.metodo }}</span>
        </div>
      </div>
      
      <div class="soluciones-grid">
        <div 
          v-for="(valor, i) in resultados.solucion" 
          :key="'sol-' + i" 
          class="solucion-item"
          :class="'solucion-' + (i % 4)"
        >
          <span class="solucion-variable">{{ resultados.variables[i] }}</span>
          <span class="solucion-igual">=</span>
          <span class="solucion-valor">{{ valor }}</span>
        </div>
      </div>
    </div>

    <!-- Tabla para gaussseidel -->
    <div v-if="resultados && resultados.tipo === 'iterativo'" class="resultados-wrapper">
      <div class="resultados-header">
        <h2>Solucion del Sistema</h2>
        <div class="metodo-usado">
          <span class="metodo-badge">{{ resultados.metodo }}</span>
        </div>
      </div>

      <div class="tabla-iteraciones-container">
        <h3>Historial de Iteraciones</h3>
        <table class="tabla-iteraciones">
          <thead>
            <tr>
              <th v-for="i in resultados.tamano" :key="'x-header-' + i">X{{ i }}</th>
              <th v-for="i in resultados.tamano" :key="'e-header-' + i">E{{ i }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(fila, idx) in resultados.tablaDatos" :key="'fila-' + idx">
              <td v-for="i in resultados.tamano" :key="'val-' + idx + '-' + i" class="celda-valor">
                {{ fila['x' + i] }}
              </td>
              <td v-for="i in resultados.tamano" :key="'err-' + idx + '-' + i" class="celda-error">
                {{ fila['e' + i] }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="soluciones-grid">
        <div 
          v-for="(valor, i) in resultados.solucion" 
          :key="'sol-' + i" 
          class="solucion-item"
          :class="'solucion-' + (i % 4)"
        >
          <span class="solucion-variable">{{ resultados.variables[i] }}</span>
          <span class="solucion-igual">=</span>
          <span class="solucion-valor">{{ valor }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.container {
  max-width: 1100px;
  margin: auto;
  padding: 2rem;
  background: #242424;
  border-radius: 1rem;
  box-shadow: 0 4px 12px rgba(0,0,0,0.6);
  font-family: system-ui, sans-serif;
  color: #f9fafb;
}

h1 {
  text-align: center;
  color: #60a5fa;
  margin-bottom: 1rem;
  font-size: 1.8rem;
}

p {
  color: #d1d5db;
  text-align: center;
  margin-bottom: 1.5rem;
}

h3 {
  color: #60a5fa;
  margin: 0 0 1rem 0;
  font-size: 1.1rem;
}

.alerta {
  margin-bottom: 1rem;
  animation: slideDown 0.3s ease-out;
}

.alerta-contenido {
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  background: #7c2d12;
  border: 1px solid #dc2626;
  border-radius: 0.5rem;
  color: #fef2f2;
  position: relative;
}

.icono-alerta {
  margin-right: 0.5rem;
  font-size: 1.2rem;
}

.mensaje-alerta {
  flex: 1;
  font-weight: 500;
}

.boton-cerrar {
  background: none;
  border: none;
  color: #fef2f2;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0;
  margin: 0;
  margin-left: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  transition: background-color 0.2s;
}

.boton-cerrar:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.selectores {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.selector-tamano,
.selector-metodo,
.selector-parametro {
  display: flex;
  flex-direction: column;
  font-size: 0.9rem;
  color: #e5e7eb;
  flex: 1;
  min-width: 200px;
}

.select-opcion,
.input-parametro {
  padding: 0.5rem;
  border: 1px solid #444;
  border-radius: 0.5rem;
  margin-top: 0.3rem;
  background: #1f1f1f;
  color: #f9fafb;
  transition: border-color 0.2s, box-shadow 0.2s;
  cursor: pointer;
  font-size: 0.95rem;
}

.input-parametro {
  cursor: text;
}

.select-opcion:focus,
.input-parametro:focus {
  outline: none;
  border-color: #60a5fa;
  box-shadow: 0 0 0 2px rgba(96, 165, 250, 0.2);
}

.seccion-matriz {
  background: #1f1f1f;
  border-radius: 1rem;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  border: 1px solid #333;
}

.matriz-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.matriz-header h3 {
  color: #60a5fa;
  margin: 0;
  font-size: 1.2rem;
}

.boton-limpiar {
  padding: 0.5rem 1rem;
  background: #dc2626;
  color: white;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.9rem;
  transition: all 0.2s ease;
}

.boton-limpiar:hover {
  background: #b91c1c;
  transform: translateY(-1px);
}

.matriz-container {
  display: flex;
  justify-content: center;
  padding: 1rem;
}

.ecuaciones-wrapper {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.ecuaciones-lista {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.ecuacion-fila {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.input-coef,
.input-resultado {
  width: 80px;
  height: 45px;
  padding: 0.3rem;
  border: 2px solid #444;
  border-radius: 0.5rem;
  background: #2d2d2d;
  color: #f9fafb;
  text-align: center;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.2s;
}

.input-coef:focus,
.input-resultado:focus {
  outline: none;
  border-color: #60a5fa;
  box-shadow: 0 0 0 2px rgba(96, 165, 250, 0.2);
  background: #1f1f1f;
}

.input-coef::-webkit-outer-spin-button,
.input-coef::-webkit-inner-spin-button,
.input-resultado::-webkit-outer-spin-button,
.input-resultado::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.input-coef[type="number"],
.input-resultado[type="number"] {
  -moz-appearance: textfield;
}

.variable-label {
  font-size: 1.3rem;
  font-weight: 600;
  color: #60a5fa;
  font-style: italic;
  margin-right: 0.25rem;
}

.operador {
  font-size: 1.2rem;
  color: #d1d5db;
  margin: 0 0.25rem;
}

.igual-label {
  font-size: 1.3rem;
  color: #60a5fa;
  font-weight: 600;
  margin: 0 0.5rem;
}

.botones-accion {
  display: flex;
  justify-content: center;
  gap: 1rem;
  margin-bottom: 2rem;
}

.boton-principal {
  padding: 0.8rem 2rem;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: white;
  border: none;
  border-radius: 0.75rem;
  cursor: pointer;
  font-weight: 600;
  font-size: 1.1rem;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}

.boton-principal:hover {
  background: linear-gradient(135deg, #1d4ed8, #1e40af);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.4);
}

.resultados-wrapper {
  margin-top: 2rem;
  background: #1f1f1f;
  border-radius: 1rem;
  padding: 1.5rem;
  border: 1px solid #333;
  animation: fadeIn 0.5s ease-out;
}

.resultados-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.resultados-header h2 {
  color: #60a5fa;
  margin: 0;
  font-size: 1.4rem;
}

.metodo-badge {
  background: linear-gradient(135deg, #059669, #047857);
  color: white;
  padding: 0.4rem 0.8rem;
  border-radius: 0.5rem;
  font-size: 0.85rem;
  font-weight: 600;
}

.tabla-iteraciones-container {
  margin-bottom: 2rem;
  overflow-x: auto;
}

.tabla-iteraciones {
  width: 100%;
  border-collapse: collapse;
  background: #2d2d2d;
  border: 1px solid #444;
  border-radius: 0.5rem;
  font-size: 0.9rem;
}

.tabla-iteraciones thead {
  background: #1a1a1a;
}

.tabla-iteraciones th {
  padding: 0.8rem;
  text-align: center;
  color: #60a5fa;
  font-weight: 600;
  border: 1px solid #444;
}

.tabla-iteraciones td {
  padding: 0.8rem;
  text-align: center;
  border: 1px solid #444;
  color: #f9fafb;
  font-family: 'Courier New', monospace;
}

.celda-valor {
  background: rgba(96, 165, 250, 0.1);
}

.celda-error {
  background: rgba(168, 85, 247, 0.1);
}

.soluciones-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.solucion-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 1.5rem;
  border-radius: 0.75rem;
  border: 2px solid;
  transition: transform 0.2s ease;
}

.solucion-item:hover {
  transform: translateY(-2px);
}

.solucion-0 {
  background: rgba(34, 197, 94, 0.1);
  border-color: #22c55e;
}

.solucion-1 {
  background: rgba(168, 85, 247, 0.1);
  border-color: #a855f7;
}

.solucion-2 {
  background: rgba(249, 115, 22, 0.1);
  border-color: #f97316;
}

.solucion-3 {
  background: rgba(59, 130, 246, 0.1);
  border-color: #3b82f6;
}

.solucion-variable {
  font-size: 1.8rem;
  font-weight: 700;
  font-style: italic;
}

.solucion-0 .solucion-variable { color: #22c55e; }
.solucion-1 .solucion-variable { color: #a855f7; }
.solucion-2 .solucion-variable { color: #f97316; }
.solucion-3 .solucion-variable { color: #3b82f6; }

.solucion-igual {
  font-size: 1.5rem;
  color: #d1d5db;
}

.solucion-valor {
  font-size: 1.5rem;
  font-weight: 700;
  font-family: 'Courier New', monospace;
  color: #f9fafb;
}

@media (max-width: 768px) {
  .container {
    padding: 1rem;
  }
  
  .selectores {
    flex-direction: column;
  }
  
  .ecuacion-fila {
    font-size: 0.9rem;
  }
  
  .input-coef,
  .input-resultado {
    width: 60px;
    height: 40px;
    font-size: 0.9rem;
  }
  
  .variable-label {
    font-size: 1.1rem;
  }
  
  .soluciones-grid {
    grid-template-columns: 1fr;
  }

  .tabla-iteraciones {
    font-size: 0.8rem;
  }

  .tabla-iteraciones th,
  .tabla-iteraciones td {
    padding: 0.5rem;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>