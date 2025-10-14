// --- 1. CONFIGURAÇÃO DO FIREBASE (IMPORTS FICAM AQUI FORA, NO TOPO) ---
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.4.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.4.0/firebase-auth.js";
import {
    getFirestore, doc, getDoc, updateDoc,
    collection, query, where, orderBy, onSnapshot
} from "https://www.gstatic.com/firebasejs/10.4.0/firebase-firestore.js";

// Suas chaves do Firebase
const firebaseConfig = {
    apiKey: "AIzaSyACK3z-cng8HwqE4HNBTs_QX3jk2IItMLY",
    authDomain: "elo-da-vida.firebaseapp.com",
    projectId: "elo-da-vida",
    storageBucket: "elo-da-vida.firebasestorage.app",
    messagingSenderId: "847174269039",
    appId: "1:847174269039:web:b7bcc62c2c8c1ed6ab759a"
};
const CLOUDINARY_URL = 'https://api.cloudinary.com/v1_1/dwarjgqqg/image/upload';
const CLOUDINARY_UPLOAD_PRESET = 'yqdldnxk';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- O CÓDIGO SÓ RODA DEPOIS QUE O HTML ESTIVER 100% PRONTO ---
document.addEventListener('DOMContentLoaded', () => {

    // --- 2. MAPEAMENTO DOS ELEMENTOS DO HTML ---
    const userNameTitle = document.getElementById('user-name');
    const userEmailSubtitle = document.getElementById('user-email');
    const profilePictureImg = document.getElementById('profile-picture');
    const uploadButtonInput = document.getElementById('upload-button');
    const logoutLinkHeader = document.getElementById('logout-link-header');
    const displayInfoDiv = document.getElementById('display-info');
    const editInfoDiv = document.getElementById('edit-info');
    const editButton = document.getElementById('edit-button');
    const saveButton = document.getElementById('save-button');
    const cancelButton = document.getElementById('cancel-button');
    const displayState = document.getElementById('display-state');
    const displayCity = document.getElementById('display-city');
    const displayBloodType = document.getElementById('display-blood-type');
    const displayAge = document.getElementById('display-age');
    const displayConditions = document.getElementById('display-conditions');
    const bloodTypeSelect = document.getElementById('blood-type');
    const ageInput = document.getElementById('age');
    const stateSelect = document.getElementById('address-state');
    const cityInput = document.getElementById('address-city');
    const conditionsInput = document.getElementById('conditions');
    const hospitalPanel = document.getElementById('hospital-panel');
    const impactCard = document.getElementById('impact-card');
    const nextDonationCard = document.getElementById('next-donation-card');
    const achievementsCard = document.getElementById('achievements-card');
    const userInfoCard = document.getElementById('user-info-card');
    const donationHistoryCard = document.getElementById('donation-history-card');
    const pendingDonationsList = document.getElementById('pending-donations-list');
    const confirmedDonationsList = document.getElementById('confirmed-donations-list');

    let currentUserId = null;

    // --- 3. PONTO DE ENTRADA DA PÁGINA ---
    onAuthStateChanged(auth, (user) => {
        if (user) {
            currentUserId = user.uid;
            loadUserProfile(currentUserId);
        } else {
            window.location.href = 'index.html';
        }
    });

    // --- 4. LÓGICA DE CARREGAMENTO INTELIGENTE ---
    const loadUserProfile = async (userId) => {
        try {
            const docRef = doc(db, "profiles", userId);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const userData = docSnap.data();

                userNameTitle.textContent = userData.fullName || "Nome do Usuário";
                userEmailSubtitle.textContent = userData.email || "email@usuario.com";
                if (userData.profilePictureUrl) {
                    profilePictureImg.src = userData.profilePictureUrl;
                }

                if (userData.userRole && userData.userRole.toLowerCase() === 'hospital') {
                    document.title = "Painel da Instituição | Elo da Vida";
                    if (hospitalPanel) hospitalPanel.style.display = 'block';
                    if (impactCard) impactCard.style.display = 'none';
                    if (nextDonationCard) nextDonationCard.style.display = 'none';
                    if (achievementsCard) achievementsCard.style.display = 'none';
                    if (userInfoCard) userInfoCard.style.display = 'none';
                    if (donationHistoryCard) donationHistoryCard.style.display = 'none';
                    const linkCriarCampanha = document.getElementById('create-campaign-link');
                    if (linkCriarCampanha) {
                        linkCriarCampanha.href = 'feed.html?acao=criar';
                    }
                } else {
                    document.title = "Minha Conta | Elo da Vida";
                    if (hospitalPanel) hospitalPanel.style.display = 'none';
                    if (impactCard) impactCard.style.display = 'block';
                    if (nextDonationCard) nextDonationCard.style.display = 'block';
                    if (achievementsCard) achievementsCard.style.display = 'block';
                    if (userInfoCard) userInfoCard.style.display = 'block';
                    if (donationHistoryCard) donationHistoryCard.style.display = 'block';

                    displayState.textContent = userData.addressState || "--";
                    displayCity.textContent = userData.addressCity || "--";
                    displayBloodType.textContent = userData.bloodType || "--";
                    displayAge.textContent = userData.age || "--";
                    displayConditions.textContent = userData.conditions || "Nenhuma";
                    bloodTypeSelect.value = userData.bloodType || "";
                    ageInput.value = userData.age || "";
                    stateSelect.value = userData.addressState || "";
                    cityInput.value = userData.addressCity || "";
                    conditionsInput.value = userData.conditions || "";
                    loadDonationHistory(userId);
                }
            }
        } catch (error) {
            console.error("Erro ao carregar perfil:", error);
        }
    };

    // --- 5. FUNÇÃO: CARREGAR HISTÓRICO DE DOAÇÕES ---
    function loadDonationHistory(userId) {
        const q = query(collection(db, "donations"), where("userId", "==", userId), orderBy("createdAt", "desc"));
        onSnapshot(q, (snapshot) => {
            pendingDonationsList.innerHTML = '';
            confirmedDonationsList.innerHTML = '';
            let pendingCount = 0;
            let confirmedCount = 0;
            snapshot.forEach(doc => {
                const data = doc.data();
                const li = document.createElement('li');
                if (data.status === 'pending') {
                    li.innerHTML = `<div class="donation-info">Compromisso pendente</div><div class="donation-code">CÓDIGO: ${doc.id}</div>`;
                    pendingDonationsList.appendChild(li);
                    pendingCount++;
                } else if (data.status === 'confirmed') {
                    const date = data.confirmedAt ? data.confirmedAt.toDate().toLocaleDateString('pt-BR') : 'N/A';
                    li.innerHTML = `<div class="donation-info">Doação confirmada!</div><div class="donation-date"><i class="fas fa-check-circle"></i> em ${date}</div>`;
                    confirmedDonationsList.appendChild(li);
                    confirmedCount++;
                }
            });
            if (pendingCount === 0) pendingDonationsList.innerHTML = `<li class="empty-list-message">Você não possui doações pendentes.</li>`;
            if (confirmedCount === 0) confirmedDonationsList.innerHTML = `<li class="empty-list-message">Seu histórico de doações está vazio.</li>`;
            document.getElementById('donations-count').textContent = confirmedCount;
        });
    }

    // --- 6. LÓGICA DE UPLOAD DA FOTO ---
    uploadButtonInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
        alert("Enviando foto, aguarde...");
        fetch(CLOUDINARY_URL, { method: 'POST', body: formData })
            .then(response => response.json())
            .then(data => {
                if (data.secure_url) {
                    const imageUrl = data.secure_url;
                    profilePictureImg.src = imageUrl;
                    saveProfilePictureUrl(imageUrl);
                }
            })
            .catch(error => console.error("Erro no upload da foto:", error));
    });

    async function saveProfilePictureUrl(url) {
        if (!currentUserId) return;
        try {
            const userDocRef = doc(db, "profiles", currentUserId);
            await updateDoc(userDocRef, { profilePictureUrl: url });
            alert("Foto de perfil atualizada!");
        } catch (error) {
            console.error("Erro ao salvar URL da foto:", error);
        }
    };

    // --- 7. LÓGICA DE SALVAR O FORMULÁRIO ---
    saveButton.addEventListener('click', async () => {
        if (!currentUserId) return;
        const updatedData = {
            bloodType: bloodTypeSelect.value,
            age: ageInput.value,
            addressState: stateSelect.value,
            addressCity: cityInput.value,
            conditions: conditionsInput.value,
        };
        try {
            const userDocRef = doc(db, "profiles", currentUserId);
            await updateDoc(userDocRef, updatedData);
            alert("Perfil atualizado com sucesso!");
            await loadUserProfile(currentUserId);
            editInfoDiv.style.display = 'none';
            displayInfoDiv.style.display = 'block';
            editButton.style.display = 'block';
        } catch (error) {
            console.error("Erro ao salvar alterações:", error);
            alert("Houve um erro ao salvar seu perfil.");
        }
    });

    // --- 8. LÓGICA PARA ALTERNAR ENTRE EXIBIÇÃO E EDIÇÃO ---
    editButton.addEventListener('click', () => {
        displayInfoDiv.style.display = 'none';
        editInfoDiv.style.display = 'block';
        editButton.style.display = 'none';
    });

    cancelButton.addEventListener('click', () => {
        editInfoDiv.style.display = 'none';
        displayInfoDiv.style.display = 'block';
        editButton.style.display = 'block';
        loadUserProfile(currentUserId);
    });

    // --- 9. LÓGICA DO BOTÃO "SAIR" ---
    logoutLinkHeader.addEventListener('click', async () => {
        try {
            await signOut(auth);
            window.location.href = 'index.html';
        } catch (error) {
            console.error("Erro ao sair:", error);
        }
    });
});