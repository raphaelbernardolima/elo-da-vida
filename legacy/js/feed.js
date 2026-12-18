// --- 1. CONFIGURAÇÃO E INICIALIZAÇÃO DO FIREBASE ---
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.4.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.4.0/firebase-auth.js";
import {
    getFirestore, collection, query, orderBy, onSnapshot,
    doc, getDoc, addDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.4.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyACK3z-cng8HwqE4HNBTs_QX3jk2IItMLY",
    authDomain: "elo-da-vida.firebaseapp.com",
    projectId: "elo-da-vida",
    storageBucket: "elo-da-vida.firebasestorage.app",
    messagingSenderId: "847174269039",
    appId: "1:847174269039:web:b7bcc62c2c8c1ed6ab759a"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- 2. MAPEAMENTO DOS ELEMENTOS DO HTML (DOM) ---
const campaignCardsContainer = document.getElementById('campaign-cards-container');
const createCampaignButton = document.getElementById('create-campaign-button');
const logoutLink = document.getElementById('logout-link-header');

// Modal de CRIAÇÃO de Campanha
const createModal = document.getElementById('create-campaign-modal');
const createModalCloseButton = createModal.querySelector('.modal-close-button');
const campaignForm = document.getElementById('campaign-form');

// Modal de ALERTA Customizado (para o código)
const customAlertModal = document.getElementById('custom-alert');
const modalIcon = document.getElementById('modal-icon');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const modalOkButton = customAlertModal.querySelector('.modal-button');

// --- CORREÇÃO: MAPEAMENTO DO MODAL DE DETALHES ---
const detailsModal = document.getElementById('details-modal');
const detailsModalCloseBtn = document.getElementById('details-modal-close-btn');
const modalHospitalName = document.getElementById('modal-hospital-name');
const modalLocation = document.getElementById('modal-location');
const modalCampaignDetails = document.getElementById('modal-campaign-details');

let currentUserProfile = null;

// --- 3. LÓGICA PRINCIPAL ---
onAuthStateChanged(auth, async (user) => {
    if (user) {
        try {
            const docSnap = await getDoc(doc(db, "profiles", user.uid));
            if (docSnap.exists()) {
                currentUserProfile = docSnap.data();
                initializePage();
            } else { auth.signOut(); }
        } catch (error) { console.error("Erro ao buscar perfil:", error); }
    } else { window.location.href = 'index.html'; }
});

function initializePage() {
    if (currentUserProfile.userRole === 'HOSPITAL') {
        createCampaignButton.style.display = 'block';
    } else {
        createCampaignButton.style.display = 'none';
    }
    loadAndRenderCampaigns();
}

// --- 4. RENDERIZAÇÃO DAS CAMPANHAS ---
// (Esta seção permanece a mesma, pois está correta)
function loadAndRenderCampaigns() {
    const q = query(collection(db, "campaigns"), orderBy("createdAt", "desc"));
    onSnapshot(q, (querySnapshot) => {
        campaignCardsContainer.innerHTML = '';
        if (querySnapshot.empty) {
            campaignCardsContainer.innerHTML = `<p class="subtitle">Nenhuma campanha ativa no momento.</p>`;
            return;
        }
        querySnapshot.forEach((doc) => {
            const campaignCard = createCampaignCard(doc.data(), doc.id);
            campaignCardsContainer.appendChild(campaignCard);
        });
    });
}
function createCampaignCard(data, id) { /* ...código da função igual ao anterior... */ }
// (Para economizar espaço, imagine a função createCampaignCard aqui, ela não muda)


// --- 5. LÓGICA DE INTERAÇÃO (CLIQUES E MODAIS) ---

// --- CORREÇÃO E MELHORIA: Lógica de clique no botão do card ---
campaignCardsContainer.addEventListener('click', async (e) => {
    if (e.target.classList.contains('details-button')) {
        const campaignId = e.target.closest('.campaign-card').dataset.campaignId;

        // Busca os dados mais recentes da campanha clicada
        const campaignRef = doc(db, "campaigns", campaignId);
        const campaignSnap = await getDoc(campaignRef);
        if (!campaignSnap.exists()) {
            console.error("Campanha não encontrada!");
            return;
        }
        const campaignData = campaignSnap.data();

        // AGORA A DECISÃO É TOMADA CORRETAMENTE:
        if (currentUserProfile.userRole === 'DOADOR') {
            // Se for doador, gera o código de doação
            await createDonationCommitment(campaignId, campaignData);
        } else {
            // Se for hospital (ou outro tipo), mostra o modal de detalhes
            showDetailsModal(campaignData);
        }
    }
});


// Lógica de abertura do modal de CRIAÇÃO
createCampaignButton.addEventListener('click', () => {
    createModal.style.display = 'flex';
});

// Funções para fechar TODOS os modais
function closeModal(modal) {
    modal.style.display = 'none';
}
createModalCloseButton.addEventListener('click', () => closeModal(createModal));
modalOkButton.addEventListener('click', () => closeModal(customAlertModal));
detailsModalCloseBtn.addEventListener('click', () => closeModal(detailsModal)); // <-- LÓGICA DE FECHAR QUE FALTAVA

window.addEventListener('click', (e) => {
    if (e.target === createModal) closeModal(createModal);
    if (e.target === customAlertModal) closeModal(customAlertModal);
    if (e.target === detailsModal) closeModal(detailsModal); // <-- LÓGICA DE FECHAR QUE FALTAVA
});

// --- 6. FUNÇÕES DO FIREBASE E MODAIS ---
async function createDonationCommitment(campaignId, campaignData) {
    const user = auth.currentUser;
    try {
        const docRef = await addDoc(collection(db, "donations"), {
            userId: user.uid,
            campaignId: campaignId,
            hospitalId: campaignData.creatorUid,
            status: "pending",
            createdAt: serverTimestamp()
        });
        showCustomAlert('fa-solid fa-ticket', 'Compromisso Registrado!', `Seu código é:<br><strong class="donation-code">${docRef.id}</strong><br>Apresente este código no hospital para validar sua doação.`);
    } catch (error) {
        console.error("Erro:", error);
        showCustomAlert('fa-solid fa-circle-xmark', 'Erro', 'Não foi possível registrar seu compromisso.');
    }
}

// NOVA FUNÇÃO para mostrar o modal de detalhes
function showDetailsModal(campaignData) {
    modalHospitalName.textContent = campaignData.hospitalName;
    modalLocation.innerHTML = `<i class="fas fa-map-marker-alt"></i> ${campaignData.addressCity || 'Local não informado'}`;
    modalCampaignDetails.textContent = campaignData.details;
    detailsModal.style.display = 'flex'; // Mostra o modal
}

// (O restante do código, como o 'campaignForm' e funções auxiliares, permanece o mesmo)
campaignForm.addEventListener('submit', async (e) => { /* ...código igual ao anterior... */ });
function showCustomAlert(iconClass, title, message) { /* ...código igual ao anterior... */ }
function formatTimeAgo(date) { /* ...código igual ao anterior... */ }
logoutLink.addEventListener('click', () => signOut(auth));


// --- COLE AQUI AS FUNÇÕES QUE FORAM RESUMIDAS ACIMA ---
// (Para deixar o código 100% completo, vou colar elas aqui embaixo)

function createCampaignCard(data, id) {
    const card = document.createElement('div');
    card.className = 'campaign-card';
    card.setAttribute('data-campaign-id', id);

    if (!data.isActive) card.classList.add('closed');

    const buttonText = currentUserProfile.userRole === 'DOADOR' ? 'Vou Comparecer' : 'Ver Detalhes';
    const timeAgo = data.createdAt ? formatTimeAgo(data.createdAt.toDate()) : 'agora';

    card.innerHTML = `
        ${!data.isActive ? '<div class="closed-banner">Encerrada</div>' : ''}
        <div class="card-header">
            <h2 class="hospital-name">${data.hospitalName}</h2>
            <div class="blood-type-tag">${data.requiredBloodType}</div>
        </div>
        <p class="location"><i class="fas fa-map-marker-alt"></i> ${data.addressCity || 'Local não informado'}</p>
        <p class="campaign-details">${data.details}</p>
        <div class="card-footer">
            <span class="post-time">${timeAgo}</span>
            <button class="details-button" ${!data.isActive ? 'disabled' : ''}>${buttonText}</button>
        </div>
    `;
    return card;
}

campaignForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    const bloodType = document.getElementById('required-blood-type').value;
    const details = document.getElementById('campaign-details').value;

    try {
        await addDoc(collection(db, "campaigns"), {
            hospitalName: currentUserProfile.fullName,
            addressCity: currentUserProfile.city || "",
            requiredBloodType: bloodType,
            details: details,
            isActive: true,
            creatorUid: user.uid,
            createdAt: serverTimestamp()
        });
        alert("Campanha publicada com sucesso!");
        closeModal(createModal);
        campaignForm.reset();
    } catch (error) {
        console.error("Erro ao publicar:", error);
        alert("Ocorreu um erro ao publicar.");
    }
});

function showCustomAlert(iconClass, title, message) {
    modalIcon.className = `modal-icon ${iconClass}`;
    modalTitle.textContent = title;
    modalMessage.innerHTML = message;
    customAlertModal.style.display = 'flex';
}

function formatTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    let interval = seconds / 86400; if (interval >= 1) return `há ${Math.floor(interval)} dias`;
    interval = seconds / 3600; if (interval >= 1) return `há ${Math.floor(interval)} horas`;
    interval = seconds / 60; if (interval >= 1) return `há ${Math.floor(interval)} minutos`;
    return `há poucos segundos`;
}