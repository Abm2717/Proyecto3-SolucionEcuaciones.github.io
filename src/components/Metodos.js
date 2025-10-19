//Funcion para encontrar el valor mayor y hacer pivoteo
export function mayorColumna(matriz, k) {
    let filaMax = k
    let valorMax = Math.abs(matriz[k][k])
    for (let i = k + 1; i < matriz.length; i++) {
        if (Math.abs(matriz[i][k]) > valorMax) {
            valorMax = Math.abs(matriz[i][k])
            filaMax = i
        }
    }
    return filaMax
}

export function gauss(matriz) {
    const n = matriz.length

    for (let k = 0; k < n - 1; k++) {
        // Pivoteo parcial
        const filaMax = mayorColumna(matriz, k)
        if (filaMax !== k) {
            const temp = matriz[k]
            matriz[k] = matriz[filaMax]
            matriz[filaMax] = temp
        }
        for (let i = k + 1; i < n; i++) {
            const factor = matriz[i][k] / matriz[k][k]
            for (let j = k; j <= n; j++) {
                matriz[i][j] -= factor * matriz[k][j]
            }   
        }
    }
    return sustitucionAtras(matriz)
}

function sustitucionAtras(matriz) {
    const n = matriz.length
    const x = new Array(n).fill(0)  
    for (let i = n - 1; i >= 0; i--) {
        x[i] = matriz[i][n]
        for (let j = i + 1; j < n; j++) {
            x[i] -= matriz[i][j] * x[j]
        }
        x[i] /= matriz[i][i]
    }
    return x
}

export function gaussJordan(matriz) {
    const n = matriz.length

    for (let k = 0; k < n; k++) {
        
        const filaMax = mayorColumna(matriz, k)
        if (filaMax !== k) {
            [matriz[k], matriz[filaMax]] = [matriz[filaMax], matriz[k]]
        }

        
        const pivote = matriz[k][k]
        for (let j = k; j <= n; j++) {
            matriz[k][j] /= pivote
        }

        
        for (let i = 0; i < n; i++) {
            if (i !== k) {
                const factor = matriz[i][k]
                for (let j = k; j <= n; j++) {
                    matriz[i][j] -= factor * matriz[k][j]
                }
            }
        }
    }

    return matriz.map(fila => fila[n])
}

export function gaussSeidel(a, x, n, eaMax) {
  let ea = new Array(n);
  let i = 0;
  let iteraciones = []; // Guardar historial

  // Inicialización
  while (i < n) {
    x[i] = 0.0;
    ea[0] = 1.0; 
    i = i + 1;
  }

  let numIteracion = 0;
  while (true) {
    let terminar = true;
    i = 0;
    let xIteracion = [...x]; // Copiar valores actuales

    while (i < n) {
      let s = 0.0;
      let xv = x[i];
      let j = 0;

      while (j < n) {
        if (i != j) {
          s = s + a[i][j] * x[j];
        }
        j = j + 1;
      }

      x[i] = (a[i][n] - s) / a[i][i];

      if (x[i] != 0.0) {
        ea[i] = Math.abs((xv - x[i]) / x[i]);
      }

      terminar = terminar && (ea[i] < eaMax);
      i = i + 1;
    }

    // Guardar iteración completa
    iteraciones.push({
      iteracion: numIteracion + 1,
      x: [...x],
      ea: [...ea]
    });

    numIteracion++;
    if (terminar || numIteracion > 1000) break;
  }

  return { x, ea, iteraciones };
}