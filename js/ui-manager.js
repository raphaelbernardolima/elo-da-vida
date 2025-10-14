// ui-manager.js - Nosso controle remoto para os modais (Versão Master Blaster)

// Pega os elementos do modal do HTML
const customAlert = document.getElementById('custom-alert');
const modalIcon = document.getElementById('modal-icon');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const modalCloseButton = document.getElementById('modal-close-button');

// Adiciona um spinner (ícone de carregamento)
const spinner = document.createElement('div');
spinner.className = 'spinner';

/**
 * Função para MOSTRAR o aviso
 * @param {string} title - O título do aviso.
 * @param {string} message - A mensagem do aviso.
 * @param {string} type - 'success', 'error', 'info', ou 'loading'.
 */
export const showAlert = (title, message, type = 'info') => {
    modalTitle.textContent = title;
    modalMessage.textContent = message;

    // Limpa o conteúdo anterior do ícone
    modalIcon.innerHTML = '';
    modalIcon.className = 'modal-icon'; // Reseta a classe

    if (type === 'loading') {
        modalIcon.appendChild(spinner); // Adiciona o spinner de carregamento
        modalCloseButton.classList.add('hidden'); // Esconde o botão "OK"
    } else {
        modalCloseButton.classList.remove('hidden'); // Mostra o botão "OK"
        let iconClass = '';
        switch (type) {
            case 'success':
                iconClass = 'fas fa-check-circle success';
                break;
            case 'error':
                iconClass = 'fas fa-times-circle error';
                break;
            default:
                iconClass = 'fas fa-info-circle info';
                break;
        }
        modalIcon.className = `modal-icon ${iconClass}`;
    }

    customAlert.classList.add('visible');
};

// Função para ESCONDER o aviso
export const hideAlert = () => {
    customAlert.classList.remove('visible');
};

// Faz o botão "OK" e o clique fora da caixa fecharem o modal
modalCloseButton.addEventListener('click', hideAlert);
customAlert.addEventListener('click', (event) => {
    if (event.target === customAlert) { // Se clicou no fundo escuro
        hideAlert();
    }
});

