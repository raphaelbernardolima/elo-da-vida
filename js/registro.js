// registro.js - Lógica de Cadastro (Versão Corrigida e Robusta)

// --- 1. CONFIGURAÇÃO DO FIREBASE ---
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.4.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.4.0/firebase-auth.js";
import { getFirestore, doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.4.0/firebase-firestore.js";

// Importa nosso controle remoto de avisos (se você tiver um)
// import { showAlert } from './ui-manager.js';

// ▼▼▼ MANTENHA SUAS CHAVES AQUI ▼▼▼
const firebaseConfig = {
    apiKey: "AIzaSyACK3z-cng8HwqE4HNBTs_QX3jk2IItMLY",
    authDomain: "elo-da-vida.firebaseapp.com",
    projectId: "elo-da-vida",
    storageBucket: "elo-da-vida.firebasestorage.app",
    messagingSenderId: "847174269039",
    appId: "1:847174269039:web:b7bcc62c2c8c1ed6ab759a"
};
// ▲▲▲ MANTENHA SUAS CHAVES AQUI ▲▲▲

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- 2. PEGANDO OS ELEMENTOS DO HTML ---
const registerButton = document.getElementById('register-button');
const fullNameInput = document.getElementById('full-name-input');
const emailInput = document.getElementById('email-input');
const passwordInput = document.getElementById('password-input');
const confirmPasswordInput = document.getElementById('confirm-password-input');
// Não precisamos mais pegar os botões de rádio individualmente

// --- 3. LÓGICA DO BOTÃO DE REGISTRO ---
registerButton.addEventListener('click', async () => {
    const fullName = fullNameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    // --- CORREÇÃO APLICADA AQUI ---
    const selectedRoleElement = document.querySelector('input[name="user_role"]:checked');
    const userRole = selectedRoleElement ? selectedRoleElement.value : null;

    // Validações
    if (!fullName || !email || !password || !confirmPassword || !userRole) {
        return alert('Atenção! Por favor, preencha todos os campos!');
    }
    if (password.length < 6) {
        return alert('Senha Fraca! Sua senha precisa ter no mínimo 6 caracteres.');
    }
    if (password !== confirmPassword) {
        return alert('Ops! As senhas não coincidem!');
    }

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Salva as informações do perfil no Firestore
        await setDoc(doc(db, "profiles", user.uid), {
            id: user.uid,
            fullName: fullName,
            email: email,
            userRole: userRole, // Agora com o valor correto!
            createdAt: serverTimestamp(), // Melhor usar o timestamp do servidor
            // Campos que serão preenchidos depois
            bloodType: "",
            age: "",
            conditions: "",
            addressCity: "",
            addressState: ""
        });

        alert('Bem-vindo(a)! Seu cadastro foi realizado com sucesso! Redirecionando para o seu perfil.');

        setTimeout(() => {
            window.location.href = 'conta.html';
        }, 2000);

    } catch (error) {
        console.error("Erro no cadastro: ", error);
        if (error.code === 'auth/email-already-in-use') {
            alert("Email Inválido! Este email já está sendo utilizado em outra conta.");
        } else {
            alert("Erro no Cadastro! Não foi possível criar sua conta. Tente novamente.");
        }
    }
});

// Nota: Troquei o showAlert() por alert() padrão para garantir que funcione sem o ui-manager.js