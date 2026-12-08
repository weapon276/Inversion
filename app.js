// =========================================
// INICIO: CONFIGURACIÓN GLOBAL Y LOCALSTORAGE
// =========================================
let isPrivacyMode = false; // Estado del botón de privacidad

// Inicializar datos en localStorage si no existen
if (!localStorage.getItem('transacciones')) {
    localStorage.setItem('transacciones', JSON.stringify([]));
}
if (!localStorage.getItem('deudas')) {
    localStorage.setItem('deudas', JSON.stringify([]));
}
// =========================================
// FIN: CONFIGURACIÓN GLOBAL
// =========================================

// =========================================
// INICIO: CONTROL DE MODALES (ABRIR/CERRAR)
// =========================================
function openModal(id) {
    document.getElementById(id).classList.add('active');
}

function closeModal(id) {
    document.getElementById(id).classList.remove('active');
}

// Cerrar modal al hacer clic fuera del contenido (en el overlay)
document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            closeModal(overlay.id);
        }
    });
});
// =========================================
// FIN: CONTROL DE MODALES
// =========================================

// =========================================
// INICIO: ALERTAS MODALES PERSONALIZADAS
// =========================================
function showAlert(title, message, type = 'success') {
    const alertTitle = document.getElementById('alert-title');
    const alertText = document.getElementById('alert-text');
    const alertBtn = document.querySelector('#modal-alert .btn');
    
    alertTitle.innerText = title;
    alertText.innerText = message;
    
    // Cambiar color del botón según el tipo
    if (type === 'error') {
        alertBtn.className = 'btn btn-gasto';
        alertTitle.style.color = 'var(--danger-red)';
    } else {
        alertBtn.className = 'btn btn-ingreso';
        alertTitle.style.color = 'var(--success-green)';
    }
    
    openModal('modal-alert');
}
// =========================================
// FIN: ALERTAS MODALES
// =========================================

// =========================================
// INICIO: BOTÓN DE PRIVACIDAD (OCULTAR/MOSTRAR VALORES)
// =========================================
document.getElementById('btn-privacy').addEventListener('click', () => {
    isPrivacyMode = !isPrivacyMode;
    const btn = document.getElementById('btn-privacy');
    
    // Seleccionar todos los elementos con la clase money-value
    const moneyElements = document.querySelectorAll('.money-value');
    
    moneyElements.forEach(el => {
        if (isPrivacyMode) {
            // Guardar el valor real en un atributo data para recuperarlo después
            if (!el.dataset.realValue) {
                el.dataset.realValue = el.innerText;
            }
            el.innerText = '***';
            btn.innerHTML = '<i class="fas fa-eye"></i> Mostrar Valores';
        } else {
            // Restaurar el valor real
            if (el.dataset.realValue) {
                el.innerText = el.dataset.realValue;
            }
            btn.innerHTML = '<i class="fas fa-eye-slash"></i> Ocultar Valores';
        }
    });
});
// =========================================
// FIN: BOTÓN DE PRIVACIDAD
// =========================================
