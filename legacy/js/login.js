/// login.js - Lógica de Login com Email/Senha E Google

// --- PASSO 1: CONFIGURAÇÃO DO FIREBASE ---
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.4.0/firebase-app.js";
import {
    getAuth,
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup
} from "https://www.gstatic.com/firebasejs/10.4.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.4.0/firebase-firestore.js";

// ▼▼▼ COLE SUAS CHAVES SEGURAS AQUI DENTRO ▼▼▼
const firebaseConfig = {
    apiKey: "AIzaSyACK3z-cng8HwqE4HNBTs_QX3jk2IItMLY",
    authDomain: "elo-da-vida.firebaseapp.com",
    projectId: "elo-da-vida",
    storageBucket: "elo-da-vida.firebasestorage.app",
    messagingSenderId: "847174269039",
    appId: "1:847174269039:web:b7bcc62c2c8c1ed6ab759a"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
console.log("Firebase conectado na página de Login!");

// --- PEGANDO OS ELEMENTOS DO HTML ---
const loginButton = document.getElementById('login-button');
const emailInput = document.getElementById('email-input');
const passwordInput = document.getElementById('password-input');
const googleLoginButton = document.getElementById('google-login-button');

// --- LÓGICA DO LOGIN COM EMAIL E SENHA ---
loginButton.addEventListener('click', async () => {
    const email = emailInput.value;
    const password = passwordInput.value;

    if (!email || !password) {
        return alert("Por favor, preencha todos os campos.");
    }

    try {
        console.log("Tentando login com email/senha...");
        await signInWithEmailAndPassword(auth, email, password);
        console.log("Login com email/senha bem-sucedido!");

        // --- CORREÇÃO DE FLUXO ---
        // Após o login, o usuário sempre vai para o feed.
        window.location.href = 'feed.html';
    } catch (error) {
        console.error("Erro no login:", error);
        alert("Email ou senha inválidos. Tente novamente.");
    }
});

// --- LÓGICA DO LOGIN COM GOOGLE ---
googleLoginButton.addEventListener('click', async () => {
    const provider = new GoogleAuthProvider();

    try {
        console.log("Abrindo popup do Google...");
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        console.log("Login com Google bem-sucedido para:", user.displayName);

        const docRef = doc(db, "profiles", user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            // Se já existe, manda pra home (fluxo normal)
            console.log("Usuário já tem perfil. Indo para a home.");
            window.location.href = 'feed.html';
        } else {
            // Se não existe, cria um perfil básico e manda pra página de conta
            console.log("Primeiro login com Google. Criando perfil...");
            await setDoc(doc(db, "profiles", user.uid), {
                id: user.uid,
                fullName: user.displayName,
                email: user.email,
                userRole: 'DOADOR', // Define como Doador por padrão
                createdAt: new Date(),
                bloodType: "",
                age: ""
            });

            alert(`Bem-vindo(a), ${user.displayName}! Complete seu perfil para continuar.`);
            window.location.href = 'conta.html';
        }

    } catch (error) {
        console.error("Erro no login com Google:", error);
        alert("Não foi possível fazer o login com o Google.");
    }
});


